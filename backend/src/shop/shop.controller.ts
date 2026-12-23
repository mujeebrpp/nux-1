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
import { RequirePermissions, Public } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { ShopService } from './shop.service';
import {
  CreateProductCategoryDto,
  UpdateProductCategoryDto,
  ProductCategoryResponse,
  CreateProductDto,
  ProductResponse,
  PublicProductResponse,
  UpdateProductDto,
  CreateInventoryDto,
  InventoryResponse,
  CreateStockMovementDto,
  StockMovementResponse,
  CreateSupplierDto,
  SupplierResponse,
  UpdateSupplierDto,
  CreatePurchaseOrderDto,
  PurchaseOrderResponse,
  CreatePurchaseOrderItemDto,
  PurchaseOrderItemResponse,
  CreateSalesOrderDto,
  SalesOrderResponse,
  CreateSalesOrderItemDto,
  SalesOrderItemResponse,
  CreateProductReturnDto,
  ProductReturnResponse,
  CreateProductReturnItemDto,
  ProductReturnItemResponse,
  UpdateSalesOrderDto,
  ShopQueryDto,
} from './dto/shop.dto';

@ApiTags('Shop')
@ApiBearerAuth()
@Controller('shop')
export class ShopController {
  constructor(private readonly shop: ShopService) {}

  // ---- Product Categories ----

  @Post('categories')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_CATEGORY_CREATE')
  @ApiOperation({ summary: 'Create a product category' })
  @ApiCreatedResponse({ description: 'Category created', type: ProductCategoryResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createCategory(@Body() dto: CreateProductCategoryDto): Promise<ProductCategoryResponse> {
    return this.shop.createCategory(dto);
  }

  @Get('categories')
  @Public()
  @ApiOperation({ summary: 'List product categories' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listCategories(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: ProductCategoryResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listCategories(query);
  }

  @Get('categories/:id')
  @Public()
  @ApiOperation({ summary: 'Get a product category' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Category', type: ProductCategoryResponse })
  @ApiNotFoundResponse({ description: 'Category not found' })
  getCategory(@Param('id') id: string): Promise<ProductCategoryResponse> {
    return this.shop.getCategory(id);
  }

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_CATEGORY_UPDATE')
  @ApiOperation({ summary: 'Update a product category' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Category updated', type: ProductCategoryResponse })
  updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateProductCategoryDto,
  ): Promise<ProductCategoryResponse> {
    return this.shop.updateCategory(id, dto);
  }

  // ---- Products ----

  @Post('products')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_PRODUCT_CREATE')
  @ApiOperation({ summary: 'Create a product' })
  @ApiCreatedResponse({ description: 'Product created', type: ProductResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createProduct(@Body() dto: CreateProductDto): Promise<ProductResponse> {
    return this.shop.createProduct(dto);
  }

  @Get('catalogue')
  @Public()
  @ApiOperation({ summary: 'Public storefront catalogue (no session required)' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listCatalogue(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: PublicProductResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listPublicProducts(query);
  }

  @Get('products')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List products' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'isAvailable', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listProducts(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: ProductResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listProducts(query);
  }

  @Get('products/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a product' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Product', type: ProductResponse })
  @ApiNotFoundResponse({ description: 'Product not found' })
  getProduct(@Param('id') id: string): Promise<ProductResponse> {
    return this.shop.getProduct(id);
  }

  @Put('products/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_PRODUCT_UPDATE')
  @ApiOperation({ summary: 'Update a product' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Product updated', type: ProductResponse })
  updateProduct(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<ProductResponse> {
    return this.shop.updateProduct(id, dto);
  }

  // ---- Inventory ----

  @Post('inventory')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_INVENTORY_CREATE')
  @ApiOperation({ summary: 'Create inventory record' })
  @ApiCreatedResponse({ description: 'Inventory created', type: InventoryResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createInventory(@Body() dto: CreateInventoryDto): Promise<InventoryResponse> {
    return this.shop.createInventory(dto);
  }

  @Get('inventory')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List inventory' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listInventory(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: InventoryResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listInventory(query);
  }

  @Get('inventory/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get inventory record' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Inventory', type: InventoryResponse })
  @ApiNotFoundResponse({ description: 'Inventory not found' })
  getInventory(@Param('id') id: string): Promise<InventoryResponse> {
    return this.shop.getInventory(id);
  }

  // ---- Stock Movements ----

  @Post('stock-movements')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_STOCK_CREATE')
  @ApiOperation({ summary: 'Create a stock movement' })
  @ApiCreatedResponse({ description: 'Movement created', type: StockMovementResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createStockMovement(
    @Body() dto: CreateStockMovementDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<StockMovementResponse> {
    return this.shop.createStockMovement(dto, actor);
  }

  @Get('stock-movements')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List stock movements' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listStockMovements(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: StockMovementResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listStockMovements(query);
  }

  // ---- Suppliers ----

  @Post('suppliers')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_SUPPLIER_CREATE')
  @ApiOperation({ summary: 'Create a supplier' })
  @ApiCreatedResponse({ description: 'Supplier created', type: SupplierResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createSupplier(@Body() dto: CreateSupplierDto): Promise<SupplierResponse> {
    return this.shop.createSupplier(dto);
  }

  @Get('suppliers')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List suppliers' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listSuppliers(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: SupplierResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listSuppliers(query);
  }

  @Get('suppliers/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a supplier' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Supplier', type: SupplierResponse })
  @ApiNotFoundResponse({ description: 'Supplier not found' })
  getSupplier(@Param('id') id: string): Promise<SupplierResponse> {
    return this.shop.getSupplier(id);
  }

  @Put('suppliers/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_SUPPLIER_UPDATE')
  @ApiOperation({ summary: 'Update a supplier' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Supplier updated', type: SupplierResponse })
  updateSupplier(
    @Param('id') id: string,
    @Body() dto: UpdateSupplierDto,
  ): Promise<SupplierResponse> {
    return this.shop.updateSupplier(id, dto);
  }

  // ---- Purchase Orders ----

  @Post('purchase-orders')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_PURCHASE_CREATE')
  @ApiOperation({ summary: 'Create a purchase order' })
  @ApiCreatedResponse({ description: 'PO created', type: PurchaseOrderResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createPurchaseOrder(
    @Body() dto: CreatePurchaseOrderDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<PurchaseOrderResponse> {
    return this.shop.createPurchaseOrder(dto, actor);
  }

  @Get('purchase-orders')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List purchase orders' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listPurchaseOrders(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: PurchaseOrderResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listPurchaseOrders(query);
  }

  @Get('purchase-orders/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a purchase order' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Purchase order', type: PurchaseOrderResponse })
  @ApiNotFoundResponse({ description: 'Purchase order not found' })
  getPurchaseOrder(@Param('id') id: string): Promise<PurchaseOrderResponse> {
    return this.shop.getPurchaseOrder(id);
  }

  @Post('purchase-orders/:id/items')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_PURCHASE_CREATE')
  @ApiOperation({ summary: 'Add item to purchase order' })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ description: 'Item added', type: PurchaseOrderItemResponse })
  addPurchaseOrderItem(
    @Param('id') poId: string,
    @Body() dto: CreatePurchaseOrderItemDto,
  ): Promise<PurchaseOrderItemResponse> {
    return this.shop.addPurchaseOrderItem(poId, dto);
  }

  // ---- Sales Orders ----

  @Post('sales-orders')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_SALE_CREATE')
  @ApiOperation({ summary: 'Create a sales order' })
  @ApiCreatedResponse({ description: 'Sales order created', type: SalesOrderResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createSalesOrder(
    @Body() dto: CreateSalesOrderDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<SalesOrderResponse> {
    return this.shop.createSalesOrder(dto, actor);
  }

  @Get('sales-orders')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List sales orders' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listSalesOrders(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: SalesOrderResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listSalesOrders(query);
  }

  @Get('sales-orders/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a sales order' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Sales order', type: SalesOrderResponse })
  @ApiNotFoundResponse({ description: 'Sales order not found' })
  getSalesOrder(@Param('id') id: string): Promise<SalesOrderResponse> {
    return this.shop.getSalesOrder(id);
  }

  @Put('sales-orders/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_SALE_UPDATE')
  @ApiOperation({ summary: 'Update a sales order' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Sales order updated', type: SalesOrderResponse })
  updateSalesOrder(
    @Param('id') id: string,
    @Body() dto: UpdateSalesOrderDto,
  ): Promise<SalesOrderResponse> {
    return this.shop.updateSalesOrder(id, dto);
  }

  @Post('sales-orders/:id/items')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_SALE_CREATE')
  @ApiOperation({ summary: 'Add item to sales order' })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ description: 'Item added', type: SalesOrderItemResponse })
  addSalesOrderItem(
    @Param('id') orderId: string,
    @Body() dto: CreateSalesOrderItemDto,
  ): Promise<SalesOrderItemResponse> {
    return this.shop.addSalesOrderItem(orderId, dto);
  }

  // ---- Product Returns ----

  @Post('returns')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_RETURN_CREATE')
  @ApiOperation({ summary: 'Create a product return' })
  @ApiCreatedResponse({ description: 'Return created', type: ProductReturnResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createProductReturn(
    @Body() dto: CreateProductReturnDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<ProductReturnResponse> {
    return this.shop.createProductReturn(dto, actor);
  }

  @Get('returns')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List product returns' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listProductReturns(
    @Query() query: ShopQueryDto,
  ): Promise<{ data: ProductReturnResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.shop.listProductReturns(query);
  }

  @Get('returns/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a product return' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Return', type: ProductReturnResponse })
  @ApiNotFoundResponse({ description: 'Return not found' })
  getProductReturn(@Param('id') id: string): Promise<ProductReturnResponse> {
    return this.shop.getProductReturn(id);
  }

  @Post('returns/:id/items')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SHOP_RETURN_CREATE')
  @ApiOperation({ summary: 'Add item to product return' })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ description: 'Item added', type: ProductReturnItemResponse })
  addProductReturnItem(
    @Param('id') returnId: string,
    @Body() dto: CreateProductReturnItemDto,
  ): Promise<ProductReturnItemResponse> {
    return this.shop.addProductReturnItem(returnId, dto);
  }
}
