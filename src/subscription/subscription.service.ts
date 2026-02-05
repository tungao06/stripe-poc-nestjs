import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { StripeService } from '../stripe/stripe.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(private readonly stripeService: StripeService) {}

  async createSubscription(dto: CreateSubscriptionDto) {
    try {
      const stripe = this.stripeService.getClient();

      // Find or create customer
      let customer: Stripe.Customer;
      const customers = await stripe.customers.list({
        email: dto.customerEmail,
        limit: 1,
      });

      if (customers.data.length > 0) {
        customer = customers.data[0];
      } else {
        customer = await stripe.customers.create({
          email: dto.customerEmail,
        });
      }

      const subscriptionParams: Stripe.SubscriptionCreateParams = {
        customer: customer.id,
        items: [{ price: dto.priceId }],
        metadata: dto.metadata || {},
      };

      if (dto.trialPeriodDays) {
        subscriptionParams.trial_period_days = dto.trialPeriodDays;
      }

      if (dto.paymentMethodId) {
        subscriptionParams.default_payment_method = dto.paymentMethodId;
      }

      const subscription = await stripe.subscriptions.create(subscriptionParams);

      this.logger.log(`Subscription created: ${subscription.id}`);

      return {
        id: subscription.id,
        status: subscription.status,
        customerId: subscription.customer,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      };
    } catch (error) {
      this.logger.error('Error creating subscription', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to create subscription',
      );
    }
  }

  async getSubscription(subscriptionId: string) {
    try {
      const stripe = this.stripeService.getClient();
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);

      return {
        id: subscription.id,
        status: subscription.status,
        customerId: subscription.customer,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        items: subscription.items.data.map((item) => ({
          id: item.id,
          priceId: item.price.id,
          quantity: item.quantity,
        })),
        metadata: subscription.metadata,
      };
    } catch (error) {
      this.logger.error('Error retrieving subscription', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to retrieve subscription',
      );
    }
  }

  async updateSubscription(subscriptionId: string, dto: UpdateSubscriptionDto) {
    try {
      const stripe = this.stripeService.getClient();

      const updateParams: Stripe.SubscriptionUpdateParams = {};

      if (dto.priceId) {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        updateParams.items = [
          {
            id: subscription.items.data[0].id,
            price: dto.priceId,
          },
        ];
      }

      if (dto.cancelAtPeriodEnd !== undefined) {
        updateParams.cancel_at_period_end = dto.cancelAtPeriodEnd;
      }

      if (dto.metadata) {
        updateParams.metadata = dto.metadata;
      }

      const subscription = await stripe.subscriptions.update(subscriptionId, updateParams);

      return {
        id: subscription.id,
        status: subscription.status,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      };
    } catch (error) {
      this.logger.error('Error updating subscription', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to update subscription',
      );
    }
  }

  async cancelSubscription(subscriptionId: string, immediately: boolean = false) {
    try {
      const stripe = this.stripeService.getClient();

      if (immediately) {
        const subscription = await stripe.subscriptions.cancel(subscriptionId);
        return {
          id: subscription.id,
          status: subscription.status,
          canceledAt: subscription.canceled_at,
        };
      } else {
        const subscription = await stripe.subscriptions.update(subscriptionId, {
          cancel_at_period_end: true,
        });
        return {
          id: subscription.id,
          status: subscription.status,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        };
      }
    } catch (error) {
      this.logger.error('Error canceling subscription', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to cancel subscription',
      );
    }
  }

  async listSubscriptions(customerId?: string, limit: number = 10) {
    try {
      const stripe = this.stripeService.getClient();
      const params: Stripe.SubscriptionListParams = {
        limit,
      };

      if (customerId) {
        params.customer = customerId;
      }

      const subscriptions = await stripe.subscriptions.list(params);

      return {
        data: subscriptions.data.map((sub) => ({
          id: sub.id,
          status: sub.status,
          customerId: sub.customer,
          currentPeriodStart: sub.current_period_start,
          currentPeriodEnd: sub.current_period_end,
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        })),
        hasMore: subscriptions.has_more,
      };
    } catch (error) {
      this.logger.error('Error listing subscriptions', error);
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Failed to list subscriptions',
      );
    }
  }
}
