import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  IsDecimal,
  IsBoolean,
  IsUUID,
  IsArray,
  IsDateString,
} from 'class-validator';

export class CreateProductCategoryDto {
  @ApiProperty({ example: 'PC-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Groceries' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ProductCategoryResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateProductCategoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateProductDto {
  @ApiProperty({ example: 'SKU-001' })
  @IsString()
  @IsNotEmpty()
  sku: string;

  @ApiPropertyOptional({ example: '123456789012' })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiProperty({ example: 'Organic Rice' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Category id' })
  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ example: 120 })
  @IsDecimal()
  price: string;

  @ApiPropertyOptional({ example: 80 })
  @IsOptional()
  @IsDecimal()
  costPrice?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stockQuantity?: number;

  @ApiPropertyOptional({ default: 5 })
  @IsOptional()
  @IsInt()
  @Min(0)
  minStockLevel?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}

export class ProductResponse {
  id: string;
  sku: string;
  barcode?: string | null;
  name: string;
  description?: string | null;
  categoryId: string;
  locationId: string;
  price: string;
  currency: string;
  costPrice?: string | null;
  stockQuantity: number;
  minStockLevel: number;
  isActive: boolean;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Storefront view of a product. Deliberately omits the commercial fields
 * (cost price, reorder level) so the public catalogue can be read without a
 * session.
 */
export class PublicProductResponse {
  id: string;
  sku: string;
  name: string;
  description?: string | null;
  categoryId: string;
  categoryName?: string | null;
  price: string;
  currency: string;
  stockQuantity: number;
  isAvailable: boolean;
}

export class UpdateProductDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDecimal()
  price?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDecimal()
  costPrice?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  stockQuantity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  minStockLevel?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}

export class CreateInventoryDto {
  @ApiProperty({ description: 'Product id' })
  @IsUUID()
  productId: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  quantity?: number;
}

export class InventoryResponse {
  id: string;
  productId: string;
  locationId: string;
  quantity: number;
  reservedQty: number;
  lastCounted?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateStockMovementDto {
  @ApiProperty({ description: 'Product id' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 'IN' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ description: 'Reference id' })
  @IsOptional()
  @IsString()
  referenceId?: string;

  @ApiPropertyOptional({ description: 'Performed by user id' })
  @IsOptional()
  @IsUUID()
  performedBy?: string;
}

export class StockMovementResponse {
  id: string;
  productId: string;
  locationId: string;
  type: string;
  quantity: number;
  reason?: string | null;
  referenceId?: string | null;
  performedBy?: string | null;
  createdAt: Date;
}

export class CreateSupplierDto {
  @ApiProperty({ example: 'SUP-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Fresh Foods Ltd' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class SupplierResponse {
  id: string;
  code: string;
  name: string;
  contactPerson?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  locationId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateSupplierDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreatePurchaseOrderDto {
  @ApiProperty({ description: 'Supplier id' })
  @IsUUID()
  supplierId: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ description: 'Order date (ISO)' })
  @IsDateString()
  orderDate: string;

  @ApiPropertyOptional({ description: 'Expected date (ISO)' })
  @IsOptional()
  @IsDateString()
  expectedDate?: string;
}

export class PurchaseOrderResponse {
  id: string;
  poNumber: string;
  supplierId: string;
  locationId: string;
  status: string;
  totalAmount: string;
  currency: string;
  orderDate: Date;
  expectedDate?: Date | null;
  receivedDate?: Date | null;
  createdBy?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CreatePurchaseOrderItemDto {
  @ApiProperty({ description: 'Product id' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: 120 })
  @IsDecimal()
  unitPrice: string;
}

export class PurchaseOrderItemResponse {
  id: string;
  poId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  receivedQty: number;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateSalesOrderDto {
  @ApiPropertyOptional({ description: 'Customer id' })
  @IsOptional()
  @IsUUID()
  customerId?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;
}

export class SalesOrderResponse {
  id: string;
  orderNumber: string;
  customerId?: string | null;
  locationId: string;
  status: string;
  paymentStatus: string;
  totalAmount: string;
  currency: string;
  orderDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateSalesOrderItemDto {
  @ApiProperty({ description: 'Product id' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ description: 'Unit price override' })
  @IsOptional()
  @IsDecimal()
  unitPrice?: string;
}

export class SalesOrderItemResponse {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateProductReturnDto {
  @ApiProperty({ description: 'Order id' })
  @IsUUID()
  orderId: string;

  @ApiPropertyOptional({ description: 'Customer id' })
  @IsOptional()
  @IsUUID()
  customerId?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class ProductReturnResponse {
  id: string;
  returnNumber: string;
  orderId: string;
  customerId?: string | null;
  locationId: string;
  reason?: string | null;
  status: string;
  refundAmount: string;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateProductReturnItemDto {
  @ApiProperty({ description: 'Product id' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ description: 'Unit price' })
  @IsOptional()
  @IsDecimal()
  unitPrice?: string;
}

export class ProductReturnItemResponse {
  id: string;
  returnId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateSalesOrderDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentStatus?: string;
}

export class ShopQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;
}

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}
