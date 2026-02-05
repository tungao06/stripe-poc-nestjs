import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { StripeService } from '../stripe/stripe.service';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly stripeService: StripeService,
    private readonly configService: ConfigService,
  ) {}

  async createPaymentIntent(dto: CreatePaymentIntentDto) {
    try {
      const stripe = this.stripeService.getClient();

      const params: Stripe.PaymentIntentCreateParams = {
        amount: dto.amount,
        currency: dto.currency.toLowerCase(),
        automatic_payment_methods: {
          enabled: true,
        },
        metadata: dto.metadata || {},
      };

      if (dto.description) {
        params.description = dto.description;
      }

      if (dto.customerEmail) {
        // Try to find existing customer or create new one
        const customers = await stripe.customers.list({
          email: dto.customerEmail,
          limit: 1,
        });

        if (customers.data.length > 0) {
          params.customer = customers.data[0].id;
        } else {
          const customer = await stripe.customers.create({
            email: dto.customerEmail,
          });
          params.customer = customer.id;
        }
      }

      const paymentIntent = await stripe.paymentIntents.create(params);

      this.logger.log(`Payment Intent created: ${paymentIntent.id}`);

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
      };
    } catch (error) {
      this.logger.error('Error creating payment intent', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to create payment intent',
      );
    }
  }

  async getPaymentIntent(paymentIntentId: string) {
    try {
      const stripe = this.stripeService.getClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      return {
        id: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
        clientSecret: paymentIntent.client_secret,
        customer: paymentIntent.customer,
        metadata: paymentIntent.metadata,
        created: paymentIntent.created,
      };
    } catch (error) {
      this.logger.error('Error retrieving payment intent', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to retrieve payment intent',
      );
    }
  }

  async confirmPayment(paymentIntentId: string) {
    try {
      const stripe = this.stripeService.getClient();
      const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId);

      return {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
      };
    } catch (error) {
      this.logger.error('Error confirming payment', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to confirm payment',
      );
    }
  }

  async cancelPayment(paymentIntentId: string) {
    try {
      const stripe = this.stripeService.getClient();
      const paymentIntent = await stripe.paymentIntents.cancel(paymentIntentId);

      return {
        id: paymentIntent.id,
        status: paymentIntent.status,
      };
    } catch (error) {
      this.logger.error('Error canceling payment', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to cancel payment',
      );
    }
  }

  async listPayments(limit: number = 10, startingAfter?: string) {
    try {
      const stripe = this.stripeService.getClient();
      const params: Stripe.PaymentIntentListParams = {
        limit,
      };

      if (startingAfter) {
        params.starting_after = startingAfter;
      }

      const paymentIntents = await stripe.paymentIntents.list(params);

      return {
        data: paymentIntents.data.map((pi) => ({
          id: pi.id,
          amount: pi.amount,
          currency: pi.currency,
          status: pi.status,
          customer: pi.customer,
          created: pi.created,
        })),
        hasMore: paymentIntents.has_more,
      };
    } catch (error) {
      this.logger.error('Error listing payments', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to list payments',
      );
    }
  }
}
