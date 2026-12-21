import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UsersService, UserResponse } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuditService } from '../audit/audit.service';

@ApiTags('Users')
@ApiParam({ name: 'id', format: 'uuid' })
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a user (public registration)' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ description: 'The user was created.' })
  @ApiBadRequestResponse({ description: 'The payload failed validation.' })
  async create(@Body() dto: CreateUserDto): Promise<UserResponse> {
    const user = await this.usersService.create(dto);
    await this.auditService.log({
      action: 'USER_CREATE',
      target: user.id,
      details: { email: user.email, role: user.role },
    });
    return user;
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List all users (paginated, authenticated)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<{ data: UserResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.usersService.findAll(page, limit);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Fetch a single user by id (authenticated)' })
  @ApiNotFoundResponse({ description: 'No user exists with that id.' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<UserResponse> {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update an existing user (authenticated)' })
  @ApiBody({ type: UpdateUserDto })
  @ApiNotFoundResponse({ description: 'No user exists with that id.' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @Req() req: { user?: { sub: string; role: string } },
  ): Promise<UserResponse> {
    const user = await this.usersService.update(id, dto, req.user?.sub, req.user?.role);
    const isPrivilegedChange = dto.role !== undefined || dto.isActive !== undefined;
    if (isPrivilegedChange && req.user?.role === 'ADMIN') {
      await this.auditService.log({
        userId: req.user.sub,
        action: 'USER_PRIVILEGED_UPDATE',
        target: id,
        details: {
          changedFields: Object.keys(dto).filter((k) => k === 'role' || k === 'isActive'),
        },
        ipAddress: (req as any).ip,
      });
    }
    return user;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a user (admin only)' })
  @ApiNotFoundResponse({ description: 'No user exists with that id.' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: { user?: { sub: string } },
  ): Promise<void> {
    await this.usersService.remove(id);
    await this.auditService.log({
      userId: req.user?.sub,
      action: 'USER_DELETE',
      target: id,
      ipAddress: (req as any).ip,
    });
  }
}
