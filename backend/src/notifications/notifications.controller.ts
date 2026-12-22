import {
  Controller,
  Get,
  Post,
  Put,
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
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/notification.dto';
import {
  CreateNotificationPreferenceDto,
  UpdateNotificationPreferenceDto,
  NotificationPreferenceResponse,
} from './dto/notification-preference.dto';
import {
  CreateNotificationDeliveryDto,
  NotificationDeliveryResponse,
} from './dto/notification-delivery.dto';
import {
  CreateOutboxEventDto,
  OutboxEventResponse,
  OutboxEventQueryDto,
} from './dto/outbox-event.dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  // ---- Notifications ----

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_CREATE')
  @ApiOperation({ summary: 'Create a notification' })
  @ApiCreatedResponse({ description: 'Notification created' })
  create(@Body() dto: CreateNotificationDto) {
    return this.notifications.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List notifications' })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query('page') page?: string, @Query('limit') limit?: string, @Query('userId') userId?: string) {
    return this.notifications.list(page ? parseInt(page, 10) : 1, limit ? parseInt(limit, 10) : 10, userId);
  }

  @Post(':id/sent')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_UPDATE')
  @ApiOperation({ summary: 'Mark a notification as sent' })
  @ApiParam({ name: 'id', type: String })
  markSent(@Param('id') id: string) {
    return this.notifications.markSent(id);
  }

  // ---- Notification Preferences ----

  @Get('preferences/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get notification preferences for a user' })
  @ApiParam({ name: 'userId', type: String })
  @ApiOkResponse({ description: 'Preferences', type: NotificationPreferenceResponse })
  getPreference(@Param('userId') userId: string): Promise<NotificationPreferenceResponse> {
    return this.notifications.getPreference(userId);
  }

  @Put('preferences/:userId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_UPDATE')
  @ApiOperation({ summary: 'Update notification preferences for a user' })
  @ApiParam({ name: 'userId', type: String })
  @ApiOkResponse({ description: 'Preferences updated', type: NotificationPreferenceResponse })
  updatePreference(
    @Param('userId') userId: string,
    @Body() dto: UpdateNotificationPreferenceDto,
  ): Promise<NotificationPreferenceResponse> {
    return this.notifications.updatePreference(userId, dto);
  }

  // ---- Notification Deliveries ----

  @Post('deliveries')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_CREATE')
  @ApiOperation({ summary: 'Create a notification delivery record' })
  @ApiCreatedResponse({ description: 'Delivery created', type: NotificationDeliveryResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createDelivery(@Body() dto: CreateNotificationDeliveryDto): Promise<NotificationDeliveryResponse> {
    return this.notifications.createDelivery(dto);
  }

  @Get('deliveries')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List notification deliveries' })
  @ApiQuery({ name: 'notificationId', required: false, type: String })
  @ApiQuery({ name: 'channel', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listDeliveries(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('notificationId') notificationId?: string,
    @Query('channel') channel?: string,
    @Query('status') status?: string,
  ) {
    return this.notifications.listDeliveries(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
      notificationId,
      channel,
      status,
    );
  }

  @Post('deliveries/:id/sent')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_UPDATE')
  @ApiOperation({ summary: 'Mark a delivery as sent' })
  @ApiParam({ name: 'id', type: String })
  @ApiQuery({ name: 'providerRef', required: false, type: String })
  markDeliverySent(@Param('id') id: string, @Query('providerRef') providerRef?: string) {
    return this.notifications.markDeliverySent(id, providerRef);
  }

  @Post('deliveries/:id/failed')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_UPDATE')
  @ApiOperation({ summary: 'Mark a delivery as failed' })
  @ApiParam({ name: 'id', type: String })
  @ApiQuery({ name: 'errorMessage', required: false, type: String })
  markDeliveryFailed(@Param('id') id: string, @Query('errorMessage') errorMessage?: string) {
    return this.notifications.markDeliveryFailed(id, errorMessage ?? '');
  }

  // ---- Outbox Events ----

  @Post('outbox')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_CREATE')
  @ApiOperation({ summary: 'Create an outbox event' })
  @ApiCreatedResponse({ description: 'Outbox event created', type: OutboxEventResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createOutboxEvent(@Body() dto: CreateOutboxEventDto): Promise<OutboxEventResponse> {
    return this.notifications.createOutboxEvent(dto);
  }

  @Get('outbox')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List outbox events' })
  @ApiQuery({ name: 'aggregateType', required: false, type: String })
  @ApiQuery({ name: 'aggregateId', required: false, type: String })
  @ApiQuery({ name: 'eventType', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listOutboxEvents(
    @Query() query: OutboxEventQueryDto,
  ): Promise<{ data: OutboxEventResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.notifications.listOutboxEvents(query);
  }

  @Post('outbox/:id/published')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_UPDATE')
  @ApiOperation({ summary: 'Mark an outbox event as published' })
  @ApiParam({ name: 'id', type: String })
  markOutboxPublished(@Param('id') id: string) {
    return this.notifications.markOutboxPublished(id);
  }

  @Post('outbox/:id/failed')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('NOTIFICATION_UPDATE')
  @ApiOperation({ summary: 'Mark an outbox event as failed' })
  @ApiParam({ name: 'id', type: String })
  @ApiQuery({ name: 'errorMessage', required: false, type: String })
  markOutboxFailed(@Param('id') id: string, @Query('errorMessage') errorMessage?: string) {
    return this.notifications.markOutboxFailed(id, errorMessage ?? '');
  }
}
