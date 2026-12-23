import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '@prisma/client';
import type { AuthUser } from '../common/decorators/auth.decorators';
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
  Paged,
} from './dto/shop.dto';

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toCategoryResponse(c: any): ProductCategoryResponse {
  return {
    id: c.id,
    code: c.code,
    name: c.name,
    description: c.description,
    locationId: c.locationId,
    isActive: c.isActive,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

function toProductResponse(p: any): ProductResponse {
  return {
    id: p.id,
    sku: p.sku,
    barcode: p.barcode,
    name: p.name,
    description: p.description,
    categoryId: p.categoryId,
    locationId: p.locationId,
    price: String(p.price),
    currency: p.currency,
    costPrice: p.costPrice ? String(p.costPrice) : null,
    stockQuantity: p.stockQuantity,
    minStockLevel: p.minStockLevel,
    isActive: p.isActive,
    isAvailable: p.isAvailable,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

/**
 * Storefront projection. Commercial fields (cost price, reorder level) are
 * dropped so the public catalogue can be served without a session.
 */
function toPublicProductResponse(p: any): PublicProductResponse {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    description: p.description,
    categoryId: p.categoryId,
    categoryName: p.category?.name ?? null,
    price: String(p.price),
    currency: p.currency,
    stockQuantity: p.stockQuantity,
    isAvailable: p.isAvailable,
  };
}

function toInventoryResponse(i: any): InventoryResponse {
  return {
    id: i.id,
    productId: i.productId,
    locationId: i.locationId,
    quantity: i.quantity,
    reservedQty: i.reservedQty,
    lastCounted: i.lastCounted,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function toStockMovementResponse(m: any): StockMovementResponse {
  return {
    id: m.id,
    productId: m.productId,
    locationId: m.locationId,
    type: m.type,
    quantity: m.quantity,
    reason: m.reason,
    referenceId: m.referenceId,
    performedBy: m.performedBy,
    createdAt: m.createdAt,
  };
}

function toSupplierResponse(s: any): SupplierResponse {
  return {
    id: s.id,
    code: s.code,
    name: s.name,
    contactPerson: s.contactPerson,
    phone: s.phone,
    email: s.email,
    address: s.address,
    locationId: s.locationId,
    isActive: s.isActive,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

function toPurchaseOrderResponse(po: any): PurchaseOrderResponse {
  return {
    id: po.id,
    poNumber: po.poNumber,
    supplierId: po.supplierId,
    locationId: po.locationId,
    status: po.status,
    totalAmount: String(po.totalAmount),
    currency: po.currency,
    orderDate: po.orderDate,
    expectedDate: po.expectedDate,
    receivedDate: po.receivedDate,
    createdBy: po.createdBy,
    createdAt: po.createdAt,
    updatedAt: po.updatedAt,
  };
}

function toPurchaseOrderItemResponse(i: any): PurchaseOrderItemResponse {
  return {
    id: i.id,
    poId: i.poId,
    productId: i.productId,
    quantity: i.quantity,
    unitPrice: String(i.unitPrice),
    totalPrice: String(i.totalPrice),
    receivedQty: i.receivedQty,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function toSalesOrderResponse(o: any): SalesOrderResponse {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerId: o.customerId,
    locationId: o.locationId,
    status: o.status,
    paymentStatus: o.paymentStatus,
    totalAmount: String(o.totalAmount),
    currency: o.currency,
    orderDate: o.orderDate,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

function toSalesOrderItemResponse(i: any): SalesOrderItemResponse {
  return {
    id: i.id,
    orderId: i.orderId,
    productId: i.productId,
    quantity: i.quantity,
    unitPrice: String(i.unitPrice),
    totalPrice: String(i.totalPrice),
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function toProductReturnResponse(r: any): ProductReturnResponse {
  return {
    id: r.id,
    returnNumber: r.returnNumber,
    orderId: r.orderId,
    customerId: r.customerId,
    locationId: r.locationId,
    reason: r.reason,
    status: r.status,
    refundAmount: String(r.refundAmount),
    currency: r.currency,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function toProductReturnItemResponse(i: any): ProductReturnItemResponse {
  return {
    id: i.id,
    returnId: i.returnId,
    productId: i.productId,
    quantity: i.quantity,
    unitPrice: String(i.unitPrice),
    totalPrice: String(i.totalPrice),
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class ShopService {
  constructor(private readonly prisma: PrismaService) {}

  private get shop() {
    return this.prisma as any;
  }

  // ---- Product Categories ----

  async createCategory(dto: CreateProductCategoryDto): Promise<ProductCategoryResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.shop.productCategory.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Category code already exists');

    const category = await this.shop.productCategory.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        locationId: dto.locationId,
        isActive: dto.isActive ?? true,
      },
    });
    return toCategoryResponse(category);
  }

  async listCategories(query: ShopQueryDto): Promise<Paged<ProductCategoryResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.shop.productCategory.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
      }),
      this.shop.productCategory.count({ where }),
    ]);
    return { data: data.map(toCategoryResponse), meta: { page: p, limit: l, total } };
  }

  async getCategory(id: string): Promise<ProductCategoryResponse> {
    const category = await this.shop.productCategory.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    return toCategoryResponse(category);
  }

  async updateCategory(id: string, dto: UpdateProductCategoryDto): Promise<ProductCategoryResponse> {
    await this.getCategory(id);
    const category = await this.shop.productCategory.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return toCategoryResponse(category);
  }

  // ---- Products ----

  async createProduct(dto: CreateProductDto): Promise<ProductResponse> {
    const category = await this.shop.productCategory.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');
    if (category.locationId !== dto.locationId) {
      throw new BadRequestException('Category does not belong to the location');
    }

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.shop.product.findUnique({ where: { sku: dto.sku } });
    if (existing) throw new ConflictException('SKU already exists');

    if (dto.barcode) {
      const barcodeExisting = await this.shop.product.findUnique({
        where: { barcode: dto.barcode },
      });
      if (barcodeExisting) throw new ConflictException('Barcode already exists');
    }

    const product = await this.shop.product.create({
      data: {
        sku: dto.sku,
        barcode: dto.barcode ?? null,
        name: dto.name,
        description: dto.description ?? null,
        categoryId: dto.categoryId,
        locationId: dto.locationId,
        price: dto.price,
        currency: 'INR',
        costPrice: dto.costPrice ?? null,
        stockQuantity: dto.stockQuantity ?? 0,
        minStockLevel: dto.minStockLevel ?? 5,
        isActive: dto.isActive ?? true,
        isAvailable: dto.isAvailable ?? true,
      },
    });
    return toProductResponse(product);
  }

  async listProducts(query: ShopQueryDto): Promise<Paged<ProductResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.isAvailable !== undefined) where.isAvailable = query.isAvailable;

    const [data, total] = await this.prisma.$transaction([
      this.shop.product.findMany({
        where,
        skip,
        take: l,
        orderBy: { sku: 'asc' },
        include: { category: true },
      }),
      this.shop.product.count({ where }),
    ]);
    return { data: data.map(toProductResponse), meta: { page: p, limit: l, total } };
  }

  /**
   * Public storefront catalogue. Only active, available products are exposed
   * and the commercial fields are stripped.
   */
  async listPublicProducts(query: ShopQueryDto): Promise<Paged<PublicProductResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = { isActive: true, isAvailable: true };
    if (query.locationId) where.locationId = query.locationId;
    if (query.categoryId) where.categoryId = query.categoryId;

    const [data, total] = await this.prisma.$transaction([
      this.shop.product.findMany({
        where,
        skip,
        take: l,
        orderBy: { sku: 'asc' },
        include: { category: true },
      }),
      this.shop.product.count({ where }),
    ]);
    return { data: data.map(toPublicProductResponse), meta: { page: p, limit: l, total } };
  }

  async getProduct(id: string): Promise<ProductResponse> {
    const product = await this.shop.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return toProductResponse(product);
  }

  async updateProduct(id: string, dto: UpdateProductDto): Promise<ProductResponse> {
    await this.getProduct(id);
    const product = await this.shop.product.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.costPrice !== undefined && { costPrice: dto.costPrice }),
        ...(dto.stockQuantity !== undefined && { stockQuantity: dto.stockQuantity }),
        ...(dto.minStockLevel !== undefined && { minStockLevel: dto.minStockLevel }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.isAvailable !== undefined && { isAvailable: dto.isAvailable }),
      },
      include: { category: true },
    });
    return toProductResponse(product);
  }

  // ---- Inventory ----

  async createInventory(dto: CreateInventoryDto): Promise<InventoryResponse> {
    const product = await this.shop.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Product not found');

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.shop.inventory.findUnique({
      where: { productId: dto.productId },
    });
    if (existing) throw new ConflictException('Inventory already exists for this product');

    const inventory = await this.shop.inventory.create({
      data: {
        productId: dto.productId,
        locationId: dto.locationId,
        quantity: dto.quantity ?? 0,
        reservedQty: 0,
      },
    });
    return toInventoryResponse(inventory);
  }

  async listInventory(query: ShopQueryDto): Promise<Paged<InventoryResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;

    const [data, total] = await this.prisma.$transaction([
      this.shop.inventory.findMany({
        where,
        skip,
        take: l,
        orderBy: { updatedAt: 'desc' },
        include: { product: true },
      }),
      this.shop.inventory.count({ where }),
    ]);
    return { data: data.map(toInventoryResponse), meta: { page: p, limit: l, total } };
  }

  async getInventory(id: string): Promise<InventoryResponse> {
    const inventory = await this.shop.inventory.findUnique({
      where: { id },
      include: { product: true },
    });
    if (!inventory) throw new NotFoundException('Inventory not found');
    return toInventoryResponse(inventory);
  }

  // ---- Stock Movements ----

  async createStockMovement(dto: CreateStockMovementDto, actor: AuthUser): Promise<StockMovementResponse> {
    const product = await this.shop.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Product not found');

    const movement = await this.shop.stockMovement.create({
      data: {
        productId: dto.productId,
        locationId: product.locationId,
        type: dto.type,
        quantity: dto.quantity,
        reason: dto.reason ?? null,
        referenceId: dto.referenceId ?? null,
        performedBy: dto.performedBy ?? actor.sub,
      },
    });

    // Adjust inventory quantity
    const inventory = await this.shop.inventory.findUnique({
      where: { productId: dto.productId },
    });
    if (inventory) {
      const adjust = dto.type === 'IN' ? dto.quantity : -dto.quantity;
      await this.shop.inventory.update({
        where: { id: inventory.id },
        data: { quantity: inventory.quantity + adjust },
      });
    }

    return toStockMovementResponse(movement);
  }

  async listStockMovements(query: ShopQueryDto): Promise<Paged<StockMovementResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.type) where.type = query.type;

    const [data, total] = await this.prisma.$transaction([
      this.shop.stockMovement.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: { product: true },
      }),
      this.shop.stockMovement.count({ where }),
    ]);
    return { data: data.map(toStockMovementResponse), meta: { page: p, limit: l, total } };
  }

  // ---- Suppliers ----

  async createSupplier(dto: CreateSupplierDto): Promise<SupplierResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.shop.supplier.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException('Supplier code already exists');

    const supplier = await this.shop.supplier.create({
      data: {
        code: dto.code,
        name: dto.name,
        contactPerson: dto.contactPerson ?? null,
        phone: dto.phone ?? null,
        email: dto.email ?? null,
        address: dto.address ?? null,
        locationId: dto.locationId,
        isActive: dto.isActive ?? true,
      },
    });
    return toSupplierResponse(supplier);
  }

  async listSuppliers(query: ShopQueryDto): Promise<Paged<SupplierResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.shop.supplier.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
      }),
      this.shop.supplier.count({ where }),
    ]);
    return { data: data.map(toSupplierResponse), meta: { page: p, limit: l, total } };
  }

  async getSupplier(id: string): Promise<SupplierResponse> {
    const supplier = await this.shop.supplier.findUnique({ where: { id } });
    if (!supplier) throw new NotFoundException('Supplier not found');
    return toSupplierResponse(supplier);
  }

  async updateSupplier(id: string, dto: UpdateSupplierDto): Promise<SupplierResponse> {
    await this.getSupplier(id);
    const supplier = await this.shop.supplier.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.contactPerson !== undefined && { contactPerson: dto.contactPerson }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return toSupplierResponse(supplier);
  }

  // ---- Purchase Orders ----

  async createPurchaseOrder(dto: CreatePurchaseOrderDto, actor: AuthUser): Promise<PurchaseOrderResponse> {
    const supplier = await this.shop.supplier.findUnique({ where: { id: dto.supplierId } });
    if (!supplier) throw new NotFoundException('Supplier not found');

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const po = await this.shop.purchaseOrder.create({
      data: {
        poNumber: `PO-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        supplierId: dto.supplierId,
        locationId: dto.locationId,
        status: 'DRAFT',
        totalAmount: 0,
        currency: 'INR',
        orderDate: new Date(dto.orderDate),
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        createdBy: actor.sub,
      },
    });
    return toPurchaseOrderResponse(po);
  }

  async listPurchaseOrders(query: ShopQueryDto): Promise<Paged<PurchaseOrderResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.shop.purchaseOrder.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: { supplier: true },
      }),
      this.shop.purchaseOrder.count({ where }),
    ]);
    return { data: data.map(toPurchaseOrderResponse), meta: { page: p, limit: l, total } };
  }

  async getPurchaseOrder(id: string): Promise<PurchaseOrderResponse> {
    const po = await this.shop.purchaseOrder.findUnique({
      where: { id },
      include: { supplier: true, items: true },
    });
    if (!po) throw new NotFoundException('Purchase order not found');
    return toPurchaseOrderResponse(po);
  }

  async addPurchaseOrderItem(poId: string, dto: CreatePurchaseOrderItemDto): Promise<PurchaseOrderItemResponse> {
    const po = await this.shop.purchaseOrder.findUnique({ where: { id: poId } });
    if (!po) throw new NotFoundException('Purchase order not found');

    const product = await this.shop.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Product not found');

    const item = await this.shop.purchaseOrderItem.create({
      data: {
        poId,
        productId: dto.productId,
        quantity: dto.quantity,
        unitPrice: dto.unitPrice,
        totalPrice: Number(dto.unitPrice) * dto.quantity,
        receivedQty: 0,
      },
    });

    // Recalculate PO total
    const items = await this.shop.purchaseOrderItem.findMany({ where: { poId } });
    const newTotal = items.reduce((sum: number, i: any) => sum + Number(i.totalPrice), 0);
    await this.shop.purchaseOrder.update({
      where: { id: poId },
      data: { totalAmount: newTotal },
    });

    return toPurchaseOrderItemResponse(item);
  }

  // ---- Sales Orders ----

  async createSalesOrder(dto: CreateSalesOrderDto, actor: AuthUser): Promise<SalesOrderResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const order = await this.shop.salesOrder.create({
      data: {
        orderNumber: `SO-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        customerId: dto.customerId ?? null,
        locationId: dto.locationId,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        totalAmount: 0,
        currency: 'INR',
      },
    });
    return toSalesOrderResponse(order);
  }

  async listSalesOrders(query: ShopQueryDto): Promise<Paged<SalesOrderResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.shop.salesOrder.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
      this.shop.salesOrder.count({ where }),
    ]);
    return { data: data.map(toSalesOrderResponse), meta: { page: p, limit: l, total } };
  }

  async getSalesOrder(id: string): Promise<SalesOrderResponse> {
    const order = await this.shop.salesOrder.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) throw new NotFoundException('Sales order not found');
    return toSalesOrderResponse(order);
  }

  async updateSalesOrder(id: string, dto: UpdateSalesOrderDto): Promise<SalesOrderResponse> {
    await this.getSalesOrder(id);
    const order = await this.shop.salesOrder.update({
      where: { id },
      data: {
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.paymentStatus !== undefined && { paymentStatus: dto.paymentStatus }),
      },
      include: { items: true },
    });
    return toSalesOrderResponse(order);
  }

  async addSalesOrderItem(orderId: string, dto: CreateSalesOrderItemDto): Promise<SalesOrderItemResponse> {
    const order = await this.shop.salesOrder.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Sales order not found');

    const product = await this.shop.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Product not found');

    const unitPrice = dto.unitPrice ?? product.price;
    const totalPrice = Number(unitPrice) * dto.quantity;

    const item = await this.shop.salesOrderItem.create({
      data: {
        orderId,
        productId: dto.productId,
        quantity: dto.quantity,
        unitPrice,
        totalPrice,
      },
    });

    // Recalculate order total
    const items = await this.shop.salesOrderItem.findMany({ where: { orderId } });
    const newTotal = items.reduce((sum: number, i: any) => sum + Number(i.totalPrice), 0);
    await this.shop.salesOrder.update({
      where: { id: orderId },
      data: { totalAmount: newTotal },
    });

    return toSalesOrderItemResponse(item);
  }

  // ---- Product Returns ----

  async createProductReturn(dto: CreateProductReturnDto, actor: AuthUser): Promise<ProductReturnResponse> {
    const order = await this.shop.salesOrder.findUnique({ where: { id: dto.orderId } });
    if (!order) throw new NotFoundException('Sales order not found');

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const ret = await this.shop.productReturn.create({
      data: {
        returnNumber: `RET-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        orderId: dto.orderId,
        customerId: dto.customerId ?? null,
        locationId: dto.locationId,
        reason: dto.reason ?? null,
        status: 'REQUESTED',
        refundAmount: 0,
        currency: 'INR',
      },
    });
    return toProductReturnResponse(ret);
  }

  async listProductReturns(query: ShopQueryDto): Promise<Paged<ProductReturnResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.shop.productReturn.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: { returnItems: true },
      }),
      this.shop.productReturn.count({ where }),
    ]);
    return { data: data.map(toProductReturnResponse), meta: { page: p, limit: l, total } };
  }

  async getProductReturn(id: string): Promise<ProductReturnResponse> {
    const ret = await this.shop.productReturn.findUnique({
      where: { id },
      include: { returnItems: true },
    });
    if (!ret) throw new NotFoundException('Product return not found');
    return toProductReturnResponse(ret);
  }

  async addProductReturnItem(returnId: string, dto: CreateProductReturnItemDto): Promise<ProductReturnItemResponse> {
    const ret = await this.shop.productReturn.findUnique({ where: { id: returnId } });
    if (!ret) throw new NotFoundException('Product return not found');

    const product = await this.shop.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Product not found');

    const unitPrice = dto.unitPrice ?? product.price;
    const totalPrice = Number(unitPrice) * dto.quantity;

    const item = await this.shop.productReturnItem.create({
      data: {
        returnId,
        productId: dto.productId,
        quantity: dto.quantity,
        unitPrice,
        totalPrice,
      },
    });

    // Recalculate return total
    const items = await this.shop.productReturnItem.findMany({ where: { returnId } });
    const newTotal = items.reduce((sum: number, i: any) => sum + Number(i.totalPrice), 0);
    await this.shop.productReturn.update({
      where: { id: returnId },
      data: { refundAmount: newTotal },
    });

    return toProductReturnItemResponse(item);
  }
}
