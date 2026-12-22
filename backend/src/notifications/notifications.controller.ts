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
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/notification.dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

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
}
