import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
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
import { RequirePermissions, Public } from '../common/decorators/auth.decorators';
import { BookingCatalogService } from './booking-catalog.service';
import {
  CreateBookingCategoryDto,
  UpdateBookingCategoryDto,
  CreateBookingPackageDto,
  UpdateBookingPackageDto,
  CreateBookingPriceDto,
  CreateBookingRuleDto,
  UpdateBookingRuleDto,
} from './dto/catalog.dto';

@ApiTags('Booking Catalog')
@ApiBearerAuth()
@Controller('booking-catalog')
export class BookingCatalogController {
  constructor(private readonly catalog: BookingCatalogService) {}

  // Categories
  @Post('categories')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CATEGORY_CREATE')
  @ApiOperation({ summary: 'Create a booking category' })
  @ApiCreatedResponse({ description: 'Category created' })
  createCategory(@Body() dto: CreateBookingCategoryDto) {
    return this.catalog.createCategory(dto);
  }

  @Get('categories')
  @Public()
  @ApiOperation({ summary: 'List booking categories' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listCategories(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.catalog.listCategories(page ? parseInt(page, 10) : 1, limit ? parseInt(limit, 10) : 10);
  }

  @Get('categories/:id')
  @Public()
  @ApiOperation({ summary: 'Get a booking category' })
  @ApiParam({ name: 'id', type: String })
  getCategory(@Param('id') id: string) {
    return this.catalog.getCategory(id);
  }

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CATEGORY_UPDATE')
  @ApiOperation({ summary: 'Update a booking category' })
  @ApiParam({ name: 'id', type: String })
  updateCategory(@Param('id') id: string, @Body() dto: UpdateBookingCategoryDto) {
    return this.catalog.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CATEGORY_DELETE')
  @ApiOperation({ summary: 'Delete a booking category' })
  @ApiParam({ name: 'id', type: String })
  deleteCategory(@Param('id') id: string) {
    return this.catalog.deleteCategory(id);
  }

  // Packages
  @Post('packages')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PACKAGE_CREATE')
  @ApiOperation({ summary: 'Create a booking package' })
  @ApiCreatedResponse({ description: 'Package created' })
  createPackage(@Body() dto: CreateBookingPackageDto) {
    return this.catalog.createPackage(dto);
  }

  @Get('packages')
  @Public()
  @ApiOperation({ summary: 'List booking packages' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listPackages(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.catalog.listPackages(page ? parseInt(page, 10) : 1, limit ? parseInt(limit, 10) : 10);
  }

  @Get('packages/:id')
  @Public()
  @ApiOperation({ summary: 'Get a booking package' })
  @ApiParam({ name: 'id', type: String })
  getPackage(@Param('id') id: string) {
    return this.catalog.getPackage(id);
  }

  @Put('packages/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PACKAGE_UPDATE')
  @ApiOperation({ summary: 'Update a booking package' })
  @ApiParam({ name: 'id', type: String })
  updatePackage(@Param('id') id: string, @Body() dto: UpdateBookingPackageDto) {
    return this.catalog.updatePackage(id, dto);
  }

  // Prices
  @Post('prices')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PACKAGE_UPDATE')
  @ApiOperation({ summary: 'Set a package price' })
  @ApiCreatedResponse({ description: 'Price created' })
  createPrice(@Body() dto: CreateBookingPriceDto) {
    return this.catalog.createPrice(dto);
  }

  @Get('packages/:packageId/prices')
  @Public()
  @ApiOperation({ summary: 'List prices for a package' })
  @ApiParam({ name: 'packageId', type: String })
  listPrices(@Param('packageId') packageId: string) {
    return this.catalog.listPrices(packageId);
  }

  // Rules
  @Post('rules')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CATEGORY_UPDATE')
  @ApiOperation({ summary: 'Create booking rules for a category' })
  @ApiCreatedResponse({ description: 'Rule created' })
  createRule(@Body() dto: CreateBookingRuleDto) {
    return this.catalog.createRule(dto);
  }

  @Get('categories/:categoryId/rule')
  @Public()
  @ApiOperation({ summary: 'Get booking rule for a category' })
  @ApiParam({ name: 'categoryId', type: String })
  getRule(@Param('categoryId') categoryId: string) {
    return this.catalog.getRule(categoryId);
  }

  @Put('rules/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CATEGORY_UPDATE')
  @ApiOperation({ summary: 'Update a booking rule' })
  @ApiParam({ name: 'id', type: String })
  updateRule(@Param('id') id: string, @Body() dto: UpdateBookingRuleDto) {
    return this.catalog.updateRule(id, dto);
  }
}
