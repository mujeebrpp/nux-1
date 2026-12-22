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
import { CafeService } from './cafe.service';
import {
  CreateCafeTableDto,
  UpdateCafeTableDto,
  CafeTableResponse,
  CreateMenuCategoryDto,
  MenuCategoryResponse,
  UpdateMenuCategoryDto,
  CreateMenuItemDto,
  MenuItemResponse,
  UpdateMenuItemDto,
  CreateCafeOrderDto,
  CafeOrderResponse,
  UpdateCafeOrderDto,
  AddOrderItemDto,
  CafeOrderItemResponse,
  UpdateOrderItemDto,
  CafeQueryDto,
} from './dto/cafe.dto';

@ApiTags('Cafe')
@ApiBearerAuth()
@Controller('cafe')
export class CafeController {
  constructor(private readonly cafe: CafeService) {}

  // ---- Cafe Tables ----

  @Post('tables')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_TABLE_CREATE')
  @ApiOperation({ summary: 'Create a cafe table' })
  @ApiCreatedResponse({ description: 'Table created', type: CafeTableResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createTable(@Body() dto: CreateCafeTableDto): Promise<CafeTableResponse> {
    return this.cafe.createTable(dto);
  }

  @Get('tables')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List cafe tables' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listTables(
    @Query() query: CafeQueryDto,
  ): Promise<{ data: CafeTableResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.cafe.listTables(query);
  }

  @Get('tables/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a cafe table' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Table', type: CafeTableResponse })
  @ApiNotFoundResponse({ description: 'Table not found' })
  getTable(@Param('id') id: string): Promise<CafeTableResponse> {
    return this.cafe.getTable(id);
  }

  @Put('tables/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_TABLE_UPDATE')
  @ApiOperation({ summary: 'Update a cafe table' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Table updated', type: CafeTableResponse })
  updateTable(
    @Param('id') id: string,
    @Body() dto: UpdateCafeTableDto,
  ): Promise<CafeTableResponse> {
    return this.cafe.updateTable(id, dto);
  }

  // ---- Menu Categories ----

  @Post('categories')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_MENU_CREATE')
  @ApiOperation({ summary: 'Create a menu category' })
  @ApiCreatedResponse({ description: 'Category created', type: MenuCategoryResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createCategory(@Body() dto: CreateMenuCategoryDto): Promise<MenuCategoryResponse> {
    return this.cafe.createCategory(dto);
  }

  @Get('categories')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List menu categories' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listCategories(
    @Query() query: CafeQueryDto,
  ): Promise<{ data: MenuCategoryResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.cafe.listCategories(query);
  }

  @Get('categories/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a menu category' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Category', type: MenuCategoryResponse })
  @ApiNotFoundResponse({ description: 'Category not found' })
  getCategory(@Param('id') id: string): Promise<MenuCategoryResponse> {
    return this.cafe.getCategory(id);
  }

  // ---- Menu Items ----

  @Post('items')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_MENU_CREATE')
  @ApiOperation({ summary: 'Create a menu item' })
  @ApiCreatedResponse({ description: 'Item created', type: MenuItemResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createItem(@Body() dto: CreateMenuItemDto): Promise<MenuItemResponse> {
    return this.cafe.createItem(dto);
  }

  @Get('items')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List menu items' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'isAvailable', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listItems(
    @Query() query: CafeQueryDto,
  ): Promise<{ data: MenuItemResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.cafe.listItems(query);
  }

  @Get('items/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a menu item' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Item', type: MenuItemResponse })
  @ApiNotFoundResponse({ description: 'Item not found' })
  getItem(@Param('id') id: string): Promise<MenuItemResponse> {
    return this.cafe.getItem(id);
  }

  @Put('items/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_MENU_UPDATE')
  @ApiOperation({ summary: 'Update a menu item' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Item updated', type: MenuItemResponse })
  updateItem(
    @Param('id') id: string,
    @Body() dto: UpdateMenuItemDto,
  ): Promise<MenuItemResponse> {
    return this.cafe.updateItem(id, dto);
  }

  // ---- Cafe Orders ----

  @Post('orders')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_ORDER_CREATE')
  @ApiOperation({ summary: 'Create a cafe order' })
  @ApiCreatedResponse({ description: 'Order created', type: CafeOrderResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createOrder(
    @Body() dto: CreateCafeOrderDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<CafeOrderResponse> {
    return this.cafe.createOrder(dto, actor);
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List cafe orders' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'tableId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listOrders(
    @Query() query: CafeQueryDto,
  ): Promise<{ data: CafeOrderResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.cafe.listOrders(query);
  }

  @Get('orders/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a cafe order' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Order', type: CafeOrderResponse })
  @ApiNotFoundResponse({ description: 'Order not found' })
  getOrder(@Param('id') id: string): Promise<CafeOrderResponse> {
    return this.cafe.getOrder(id);
  }

  @Put('orders/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_ORDER_UPDATE')
  @ApiOperation({ summary: 'Update a cafe order' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Order updated', type: CafeOrderResponse })
  updateOrder(
    @Param('id') id: string,
    @Body() dto: UpdateCafeOrderDto,
  ): Promise<CafeOrderResponse> {
    return this.cafe.updateOrder(id, dto);
  }

  @Post('orders/:id/items')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_ORDER_CREATE')
  @ApiOperation({ summary: 'Add item to order' })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ description: 'Item added', type: CafeOrderItemResponse })
  addOrderItem(
    @Param('id') orderId: string,
    @Body() dto: AddOrderItemDto,
  ): Promise<CafeOrderItemResponse> {
    return this.cafe.addOrderItem(orderId, dto);
  }

  @Put('orders/:orderId/items/:itemId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_ORDER_UPDATE')
  @ApiOperation({ summary: 'Update an order item' })
  @ApiParam({ name: 'orderId', type: String })
  @ApiParam({ name: 'itemId', type: String })
  @ApiOkResponse({ description: 'Item updated', type: CafeOrderItemResponse })
  updateOrderItem(
    @Param('orderId') orderId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateOrderItemDto,
  ): Promise<CafeOrderItemResponse> {
    return this.cafe.updateOrderItem(orderId, itemId, dto);
  }

  @Delete('orders/:orderId/items/:itemId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CAFE_ORDER_UPDATE')
  @ApiOperation({ summary: 'Remove an item from order' })
  @ApiParam({ name: 'orderId', type: String })
  @ApiParam({ name: 'itemId', type: String })
  @ApiOkResponse({ description: 'Item removed' })
  removeOrderItem(
    @Param('orderId') orderId: string,
    @Param('itemId') itemId: string,
  ): Promise<void> {
    return this.cafe.removeOrderItem(orderId, itemId);
  }
}
