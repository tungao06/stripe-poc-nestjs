import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseInterceptors,
  UseFilters,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from '../common/filters/http-exception.filter';

@ApiTags('payments')
@Controller('payments')
@UseInterceptors(TransformInterceptor)
@UseFilters(HttpExceptionFilter)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create-intent')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a payment intent' })
  @ApiResponse({
    status: 201,
    description: 'Payment intent created successfully',
  })
  async createPaymentIntent(@Body() dto: CreatePaymentIntentDto) {
    return this.paymentService.createPaymentIntent(dto);
  }

  @Get('intent/:id')
  @ApiOperation({ summary: 'Get payment intent by ID' })
  @ApiParam({ name: 'id', description: 'Payment Intent ID' })
  @ApiResponse({
    status: 200,
    description: 'Payment intent retrieved successfully',
  })
  async getPaymentIntent(@Param('id') id: string) {
    return this.paymentService.getPaymentIntent(id);
  }

  @Post('confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm a payment intent' })
  @ApiResponse({
    status: 200,
    description: 'Payment confirmed successfully',
  })
  async confirmPayment(@Body() dto: ConfirmPaymentDto) {
    return this.paymentService.confirmPayment(dto.paymentIntentId);
  }

  @Post('cancel/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a payment intent' })
  @ApiParam({ name: 'id', description: 'Payment Intent ID' })
  @ApiResponse({
    status: 200,
    description: 'Payment canceled successfully',
  })
  async cancelPayment(@Param('id') id: string) {
    return this.paymentService.cancelPayment(id);
  }

  @Get()
  @ApiOperation({ summary: 'List all payment intents' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'startingAfter', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Payment intents retrieved successfully',
  })
  async listPayments(
    @Query('limit') limit?: string,
    @Query('startingAfter') startingAfter?: string,
  ) {
    return this.paymentService.listPayments(limit ? parseInt(limit, 10) : 10, startingAfter);
  }
}
