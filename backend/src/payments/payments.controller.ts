import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { PaymentsService } from './payments.service';
import {
  CreatePaymentDto,
  VerifyPaymentDto,
  RefundPaymentDto,
  PaymentQueryDto,
} from './dto/payment.dto';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PAYMENT_CREATE')
  @ApiOperation({ summary: 'Record a payment' })
  @ApiCreatedResponse({ description: 'Payment recorded' })
  create(@Body() dto: CreatePaymentDto, @CurrentUser() user: AuthUser) {
    return this.payments.createPayment(dto, user.sub);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List payments (own payments; admin may filter by customer)' })
  @ApiQuery({ name: 'bookingId', required: false, type: String })
  @ApiQuery({ name: 'customerId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query() query: PaymentQueryDto, @CurrentUser() user: AuthUser) {
    return this.payments.listPayments(query, user);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a payment (owner or admin)' })
  @ApiParam({ name: 'id', type: String })
  get(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.payments.getPayment(id, user);
  }

  @Post(':id/verify')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PAYMENT_VERIFY')
  @ApiOperation({ summary: 'Verify a payment (authorized staff only)' })
  @ApiParam({ name: 'id', type: String })
  verify(
    @Param('id') id: string,
    @Body() dto: VerifyPaymentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payments.verifyPayment(id, dto, user.sub, user);
  }

  @Post(':id/refund')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PAYMENT_REFUND')
  @ApiOperation({ summary: 'Request a refund (authorized staff only)' })
  @ApiParam({ name: 'id', type: String })
  refund(
    @Param('id') id: string,
    @Body() dto: RefundPaymentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payments.refundPayment(id, dto, user.sub, user);
  }

  @Post(':refundId/approve')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PAYMENT_REFUND')
  @ApiOperation({ summary: 'Approve a pending refund (authorized staff only)' })
  @ApiParam({ name: 'refundId', type: String })
  approveRefund(@Param('refundId') refundId: string, @CurrentUser() user: AuthUser) {
    return this.payments.approveRefund(refundId, user.sub, user);
  }

  @Post(':refundId/complete')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PAYMENT_REFUND')
  @ApiOperation({ summary: 'Complete an approved refund (authorized staff only)' })
  @ApiParam({ name: 'refundId', type: String })
  completeRefund(@Param('refundId') refundId: string, @CurrentUser() user: AuthUser) {
    return this.payments.completeRefund(refundId, user.sub, user);
  }

  @Post(':refundId/reject')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PAYMENT_REFUND')
  @ApiOperation({ summary: 'Reject a pending refund (authorized staff only)' })
  @ApiParam({ name: 'refundId', type: String })
  @ApiQuery({ name: 'reason', required: false, type: String })
  rejectRefund(
    @CurrentUser() user: AuthUser,
    @Param('refundId') refundId: string,
    @Query('reason') reason?: string,
  ) {
    return this.payments.rejectRefund(refundId, user.sub, user, reason);
  }
}
