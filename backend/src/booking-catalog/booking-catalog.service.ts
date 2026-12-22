import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBookingCategoryDto,
  UpdateBookingCategoryDto,
  CreateBookingPackageDto,
  UpdateBookingPackageDto,
  CreateBookingPriceDto,
  CreateBookingRuleDto,
  UpdateBookingRuleDto,
} from './dto/catalog.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page: number, limit: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

@Injectable()
export class BookingCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- Categories ----
  async createCategory(dto: CreateBookingCategoryDto) {
    const existing = await this.prisma.bookingCategory.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException('A category with this code already exists');
    }
    return this.prisma.bookingCategory.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        maxParticipants: dto.maxParticipants ?? null,
        isActive: true,
      },
    });
  }

  async listCategories(page = 1, limit = 10): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(page, limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.bookingCategory.findMany({
        skip,
        take: l,
        orderBy: { createdAt: 'desc' } as any,
      }),
      this.prisma.bookingCategory.count(),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async getCategory(id: string) {
    const cat = await this.prisma.bookingCategory.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async updateCategory(id: string, dto: UpdateBookingCategoryDto) {
    await this.getCategory(id);
    return this.prisma.bookingCategory.update({ where: { id }, data: dto });
  }

  async deleteCategory(id: string) {
    await this.getCategory(id);
    await this.prisma.bookingCategory.delete({ where: { id } });
  }

  // ---- Packages ----
  async createPackage(dto: CreateBookingPackageDto) {
    const category = await this.prisma.bookingCategory.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');
    const existing = await this.prisma.bookingPackage.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('A package with this code already exists');
    return this.prisma.bookingPackage.create({
      data: {
        code: dto.code,
        name: dto.name,
        categoryId: dto.categoryId,
        description: dto.description ?? null,
        isActive: true,
      },
    });
  }

  async listPackages(page = 1, limit = 10): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(page, limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.bookingPackage.findMany({
        skip,
        take: l,
        orderBy: { createdAt: 'desc' } as any,
        include: { category: true },
      }),
      this.prisma.bookingPackage.count(),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async getPackage(id: string) {
    const pkg = await this.prisma.bookingPackage.findUnique({ where: { id } });
    if (!pkg) throw new NotFoundException('Package not found');
    return pkg;
  }

  async updatePackage(id: string, dto: UpdateBookingPackageDto) {
    await this.getPackage(id);
    return this.prisma.bookingPackage.update({ where: { id }, data: dto });
  }

  // ---- Prices ----
  async createPrice(dto: CreateBookingPriceDto) {
    const pkg = await this.prisma.bookingPackage.findUnique({
      where: { id: dto.packageId },
    });
    if (!pkg) throw new NotFoundException('Package not found');
    return this.prisma.bookingPrice.create({
      data: {
        packageId: dto.packageId,
        price: dto.price,
        currency: dto.currency ?? 'INR',
        effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : new Date(),
        effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
        isActive: true,
      },
    });
  }

  async listPrices(packageId: string) {
    return this.prisma.bookingPrice.findMany({
      where: { packageId },
      orderBy: { effectiveFrom: 'desc' } as any,
    });
  }

  // ---- Rules ----
  async createRule(dto: CreateBookingRuleDto) {
    const category = await this.prisma.bookingCategory.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');
    const existing = await this.prisma.bookingRule.findFirst({
      where: { categoryId: dto.categoryId },
    });
    if (existing) throw new ConflictException('A rule already exists for this category');
    return this.prisma.bookingRule.create({
      data: {
        categoryId: dto.categoryId,
        advanceBookingDays: dto.advanceBookingDays ?? 0,
        maxAdvanceDays: dto.maxAdvanceDays ?? null,
        maxDurationMinutes: dto.maxDurationMinutes ?? null,
        cancellationAllowed: dto.cancellationAllowed ?? true,
        rescheduleAllowed: dto.rescheduleAllowed ?? true,
        requiresPayment: dto.requiresPayment ?? false,
        requiresApproval: dto.requiresApproval ?? false,
      },
    });
  }

  async getRule(categoryId: string) {
    const rule = await this.prisma.bookingRule.findFirst({ where: { categoryId } });
    if (!rule) throw new NotFoundException('Rule not found for category');
    return rule;
  }

  async updateRule(id: string, dto: UpdateBookingRuleDto) {
    const rule = await this.prisma.bookingRule.findUnique({ where: { id } });
    if (!rule) throw new NotFoundException('Rule not found');
    return this.prisma.bookingRule.update({ where: { id }, data: dto });
  }
}
