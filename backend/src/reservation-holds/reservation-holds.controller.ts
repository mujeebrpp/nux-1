import {
  Controller,
  Get,
  Post,
  Param,
  Body,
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
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { ReservationHoldsService } from './reservation-holds.service';
import { CreateReservationHoldDto, ConfirmHoldDto, ReleaseHoldDto } from './dto/hold.dto';

@ApiTags('Reservation Holds')
@ApiBearerAuth()
@Controller('reservations/holds')
export class ReservationHoldsController {
  constructor(private readonly holds: ReservationHoldsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HOLD_CREATE')
  @ApiOperation({ summary: 'Create a reservation hold' })
  @ApiCreatedResponse({ description: 'Hold created' })
  create(@Body() dto: CreateReservationHoldDto, @CurrentUser() user: AuthUser) {
    return this.holds.createHold(dto, user.sub);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a reservation hold (owner or admin)' })
  @ApiParam({ name: 'id', type: String })
  get(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.holds.getHold(id, user);
  }

  @Post(':id/confirm')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HOLD_CONFIRM')
  @ApiOperation({ summary: 'Confirm a reservation hold (owner or admin)' })
  @ApiParam({ name: 'id', type: String })
  confirm(
    @Param('id') id: string,
    @Body() dto: ConfirmHoldDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.holds.confirmHold(id, user.sub, dto, user);
  }

  @Post(':id/release')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HOLD_RELEASE')
  @ApiOperation({ summary: 'Release a reservation hold (owner or admin)' })
  @ApiParam({ name: 'id', type: String })
  release(
    @Param('id') id: string,
    @Body() dto: ReleaseHoldDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.holds.releaseHold(id, user.sub, dto, user);
  }

  @Post('expire-expired')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HOLD_MANAGE')
  @ApiOperation({ summary: 'Expire all expired reservation holds' })
  expireExpired() {
    return this.holds.expireExpiredHolds();
  }
}
