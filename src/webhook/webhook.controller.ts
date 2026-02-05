import { Controller, Post, Headers, Req, Logger, UseFilters, RawBodyRequest } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { WebhookService } from './webhook.service';
import { HttpExceptionFilter } from '../common/filters/http-exception.filter';

@ApiTags('webhooks')
@Controller('webhooks')
@UseFilters(HttpExceptionFilter)
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(private readonly webhookService: WebhookService) {}

  @Post('stripe')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Webhook processed successfully',
  })
  async handleStripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    this.logger.log('Received Stripe webhook');

    try {
      const event = await this.webhookService.handleWebhook(req.rawBody, signature);

      this.logger.log(`Webhook processed: ${event.type} (${event.id})`);

      return { received: true, eventId: event.id, eventType: event.type };
    } catch (error) {
      this.logger.error('Webhook processing error', error);
      throw error;
    }
  }
}
