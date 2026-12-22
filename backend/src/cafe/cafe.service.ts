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
  Paged,
} from './dto/cafe.dto';

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toTableResponse(t: any): CafeTableResponse {
  return {
    id: t.id,
    code: t.code,
    name: t.name,
    locationId: t.locationId,
    seats: t.seats,
    isActive: t.isActive,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

function toCategoryResponse(c: any): MenuCategoryResponse {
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

function toItemResponse(i: any): MenuItemResponse {
  return {
    id: i.id,
    code: i.code,
    name: i.name,
    description: i.description,
    categoryId: i.categoryId,
    locationId: i.locationId,
    price: String(i.price),
    currency: i.currency,
    isActive: i.isActive,
    isAvailable: i.isAvailable,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function toOrderResponse(o: any): CafeOrderResponse {
  return {
    id: o.id,
    code: o.code,
    tableId: o.tableId,
    customerId: o.customerId,
    locationId: o.locationId,
    status: o.status,
    totalAmount: String(o.totalAmount),
    currency: o.currency,
    paymentStatus: o.paymentStatus,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

function toOrderItemResponse(i: any): CafeOrderItemResponse {
  return {
    id: i.id,
    orderId: i.orderId,
    menuItemId: i.menuItemId,
    quantity: i.quantity,
    unitPrice: String(i.unitPrice),
    totalPrice: String(i.totalPrice),
    status: i.status,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class CafeService {
  constructor(private readonly prisma: PrismaService) {}

  private get cafe() {
    return this.prisma as any;
  }

  // ---- Cafe Tables ----

  async createTable(dto: CreateCafeTableDto): Promise<CafeTableResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.cafe.cafeTable.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Table code already exists');

    const table = await this.cafe.cafeTable.create({
      data: {
        code: dto.code,
        name: dto.name,
        locationId: dto.locationId,
        seats: dto.seats ?? 6,
        isActive: dto.isActive ?? true,
      },
    });
    return toTableResponse(table);
  }

  async listTables(query: CafeQueryDto): Promise<Paged<CafeTableResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.cafe.cafeTable.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
      }),
      this.cafe.cafeTable.count({ where }),
    ]);
    return { data: data.map(toTableResponse), meta: { page: p, limit: l, total } };
  }

  async getTable(id: string): Promise<CafeTableResponse> {
    const table = await this.cafe.cafeTable.findUnique({ where: { id } });
    if (!table) throw new NotFoundException('Table not found');
    return toTableResponse(table);
  }

  async updateTable(id: string, dto: UpdateCafeTableDto): Promise<CafeTableResponse> {
    await this.getTable(id);
    const table = await this.cafe.cafeTable.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.seats !== undefined && { seats: dto.seats }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return toTableResponse(table);
  }

  // ---- Menu Categories ----

  async createCategory(dto: CreateMenuCategoryDto): Promise<MenuCategoryResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.cafe.menuCategory.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Category code already exists');

    const category = await this.cafe.menuCategory.create({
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

  async listCategories(query: CafeQueryDto): Promise<Paged<MenuCategoryResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.cafe.menuCategory.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
      }),
      this.cafe.menuCategory.count({ where }),
    ]);
    return { data: data.map(toCategoryResponse), meta: { page: p, limit: l, total } };
  }

  async getCategory(id: string): Promise<MenuCategoryResponse> {
    const category = await this.cafe.menuCategory.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    return toCategoryResponse(category);
  }

  // ---- Menu Items ----

  async createItem(dto: CreateMenuItemDto): Promise<MenuItemResponse> {
    const category = await this.cafe.menuCategory.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    const existing = await this.cafe.menuItem.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Item code already exists');

    const item = await this.cafe.menuItem.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        categoryId: dto.categoryId,
        locationId: category.locationId,
        price: dto.price,
        currency: dto.currency ?? 'INR',
        isActive: dto.isActive ?? true,
        isAvailable: dto.isAvailable ?? true,
      },
    });
    return toItemResponse(item);
  }

  async listItems(query: CafeQueryDto): Promise<Paged<MenuItemResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.isAvailable !== undefined) where.isAvailable = query.isAvailable;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.cafe.menuItem.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
        include: { category: true },
      }),
      this.cafe.menuItem.count({ where }),
    ]);
    return { data: data.map(toItemResponse), meta: { page: p, limit: l, total } };
  }

  async getItem(id: string): Promise<MenuItemResponse> {
    const item = await this.cafe.menuItem.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!item) throw new NotFoundException('Item not found');
    return toItemResponse(item);
  }

  async updateItem(id: string, dto: UpdateMenuItemDto): Promise<MenuItemResponse> {
    await this.getItem(id);
    const item = await this.cafe.menuItem.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.isAvailable !== undefined && { isAvailable: dto.isAvailable }),
      },
      include: { category: true },
    });
    return toItemResponse(item);
  }

  // ---- Cafe Orders ----

  async createOrder(dto: CreateCafeOrderDto, actor: AuthUser): Promise<CafeOrderResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    if (dto.tableId) {
      const table = await this.cafe.cafeTable.findUnique({
        where: { id: dto.tableId },
      });
      if (!table) throw new NotFoundException('Table not found');
      if (table.locationId !== dto.locationId) {
        throw new BadRequestException('Table does not belong to the location');
      }
    }

    const order = await this.cafe.cafeOrder.create({
      data: {
        tableId: dto.tableId ?? null,
        customerId: dto.customerId ?? null,
        locationId: dto.locationId,
        status: 'PENDING',
        totalAmount: 0,
        currency: 'INR',
        paymentStatus: 'PENDING',
      },
    });
    return toOrderResponse(order);
  }

  async listOrders(query: CafeQueryDto): Promise<Paged<CafeOrderResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.tableId) where.tableId = query.tableId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.cafe.cafeOrder.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: { items: true, table: true },
      }),
      this.cafe.cafeOrder.count({ where }),
    ]);
    return { data: data.map(toOrderResponse), meta: { page: p, limit: l, total } };
  }

  async getOrder(id: string): Promise<CafeOrderResponse> {
    const order = await this.cafe.cafeOrder.findUnique({
      where: { id },
      include: { items: true, table: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    return toOrderResponse(order);
  }

  async updateOrder(id: string, dto: UpdateCafeOrderDto): Promise<CafeOrderResponse> {
    await this.getOrder(id);
    const order = await this.cafe.cafeOrder.update({
      where: { id },
      data: {
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.paymentStatus !== undefined && { paymentStatus: dto.paymentStatus }),
      },
      include: { items: true, table: true },
    });
    return toOrderResponse(order);
  }

  async addOrderItem(
    orderId: string,
    dto: AddOrderItemDto,
  ): Promise<CafeOrderItemResponse> {
    const order = await this.cafe.cafeOrder.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    const item = await this.cafe.menuItem.findUnique({
      where: { id: dto.menuItemId },
    });
    if (!item) throw new NotFoundException('Menu item not found');

    const quantity = dto.quantity ?? 1;
    const unitPrice = dto.unitPrice ?? item.price;
    const totalPrice = Number(unitPrice) * quantity;

    const orderItem = await this.cafe.cafeOrderItem.create({
      data: {
        orderId,
        menuItemId: dto.menuItemId,
        quantity,
        unitPrice,
        totalPrice,
        status: 'PENDING',
      },
    });

    // Recalculate order total
    const allItems = await this.cafe.cafeOrderItem.findMany({
      where: { orderId },
    });
    const newTotal = allItems.reduce((sum: number, i: any) => sum + Number(i.totalPrice), 0);

    await this.cafe.cafeOrder.update({
      where: { id: orderId },
      data: { totalAmount: newTotal },
    });

    return toOrderItemResponse(orderItem);
  }

  async updateOrderItem(
    orderId: string,
    itemId: string,
    dto: UpdateOrderItemDto,
  ): Promise<CafeOrderItemResponse> {
    const orderItem = await this.cafe.cafeOrderItem.findUnique({
      where: { id: itemId },
    });
    if (!orderItem || orderItem.orderId !== orderId) {
      throw new NotFoundException('Order item not found');
    }

    const updated = await this.cafe.cafeOrderItem.update({
      where: { id: itemId },
      data: {
        ...(dto.quantity !== undefined && { quantity: dto.quantity }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });

    // Recalculate total price if quantity changed
    if (dto.quantity !== undefined) {
      await this.cafe.cafeOrderItem.update({
        where: { id: itemId },
        data: {
          totalPrice: Number(updated.unitPrice) * dto.quantity,
        },
      });
    }

    // Recalculate order total
    const allItems = await this.cafe.cafeOrderItem.findMany({
      where: { orderId },
    });
    const newTotal = allItems.reduce((sum: number, i: any) => sum + Number(i.totalPrice), 0);

    await this.cafe.cafeOrder.update({
      where: { id: orderId },
      data: { totalAmount: newTotal },
    });

    return toOrderItemResponse(updated);
  }

  async removeOrderItem(orderId: string, itemId: string): Promise<void> {
    const orderItem = await this.cafe.cafeOrderItem.findUnique({
      where: { id: itemId },
    });
    if (!orderItem || orderItem.orderId !== orderId) {
      throw new NotFoundException('Order item not found');
    }

    await this.cafe.cafeOrderItem.delete({ where: { id: itemId } });

    // Recalculate order total
    const allItems = await this.cafe.cafeOrderItem.findMany({
      where: { orderId },
    });
    const newTotal = allItems.reduce((sum: number, i: any) => sum + Number(i.totalPrice), 0);

    await this.cafe.cafeOrder.update({
      where: { id: orderId },
      data: { totalAmount: newTotal },
    });
  }
}
