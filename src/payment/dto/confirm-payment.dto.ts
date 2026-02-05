import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConfirmPaymentDto {
  @ApiProperty({ description: 'Payment Intent ID' })
  @IsNotEmpty()
  @IsString()
  paymentIntentId: string;
}
