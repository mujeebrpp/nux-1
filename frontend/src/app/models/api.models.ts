export interface HealthResponse {
  success: boolean;
  service: string;
  status: string;
  timestamp: string;
}

export interface DatabaseHealthResponse {
  application: string;
  database: string;
  status: string;
  databaseStatus: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash?: string | null;
  role: string;
  permissions?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  isActive?: boolean;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  isActive?: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  /** Signed-in identity, including the permission codes granted to the user's role. */
  user?: User;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface ApiError {
  code: string;
  message: string;
  details: Record<string, unknown>;
  timestamp: string;
  path: string;
}

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

export interface Location {
  id: string;
  code: string;
  name: string;
  address?: string | null;
  city: string;
  state: string;
  postalCode?: string | null;
  country: string;
  timezone: string;
  phone?: string | null;
  email?: string | null;
  isActive: boolean;
  maxCapacity: number;
  operationalTarget: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLocationDto {
  code: string;
  name: string;
  address?: string;
  city: string;
  state: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  email?: string;
  isActive?: boolean;
  maxCapacity?: number;
  operationalTarget?: number;
}

export interface Facility {
  id: string;
  code: string;
  name: string;
  category: string;
  locationId: string;
  isActive: boolean;
  maxCapacity?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFacilityDto {
  code: string;
  name: string;
  category: string;
  locationId: string;
  isActive?: boolean;
  maxCapacity?: number;
}

export interface Resource {
  id: string;
  code: string;
  name: string;
  category: string;
  facilityId: string;
  capacity: number;
  quantity: number;
  isActive: boolean;
  underMaintenance: boolean;
  configJson?: any;
  effectiveFrom: string;
  effectiveTo?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResourceDto {
  code: string;
  name: string;
  category: string;
  facilityId: string;
  capacity?: number;
  quantity?: number;
  isActive?: boolean;
  underMaintenance?: boolean;
  configJson?: any;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export interface Slot {
  id: string;
  code: string;
  templateId?: string | null;
  locationId: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  slotType: string;
  capacity: number;
  bookedCount: number;
  isAvailable: boolean;
  isExclusive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AvailabilitySlot {
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'limited' | 'full' | 'unavailable';
  remainingCapacity: number;
  maxParticipants: number;
  availableResources: any[];
  restrictions: string[];
  reason?: string;
}

export interface BookingCategory {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  maxParticipants?: number | null;
}

export interface BookingPackage {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  description?: string | null;
  currency: string;
  isActive: boolean;
}

export interface Booking {
  id: string;
  reference: string;
  customerId: string;
  locationId: string;
  familyId?: string | null;
  categoryId: string;
  packageId?: string | null;
  bookingType: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  status: string;
  participantCount: number;
  priceSnapshot: any;
  totalAmount: number;
  currency: string;
  paymentStatus: string;
  bookedAt: string;
  confirmedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  /** Related records are included on the detail endpoints. */
  location?: Location | null;
  category?: BookingCategory | null;
  package?: BookingPackage | null;
  updatedAt: string;
}

export interface CreateBookingDto {
  locationId: string;
  categoryId: string;
  packageId?: string;
  bookingType: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  participantCount?: number;
  familyId?: string;
  resourceIds?: string[];
  idempotencyKey?: string;
}

export interface ConfirmBookingDto {
  paymentReference?: string;
}

export interface CancelBookingDto {
  reason: string;
}

export interface RescheduleBookingDto {
  slotId: string;
  startTime: string;
  endTime: string;
  reason: string;
}

export interface ReservationHold {
  id: string;
  reference: string;
  customerId: string;
  locationId: string;
  slotId?: string | null;
  status: string;
  expiresAt: string;
  participantCount: number;
  resourcesJson?: any;
  confirmedBookingId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReservationHoldDto {
  locationId: string;
  slotId: string;
  participantCount?: number;
  resourceIds?: string[];
  expiresAt?: string;
}

export interface Payment {
  id: string;
  reference: string;
  bookingId: string;
  customerId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  transactionId?: string | null;
  paidAt?: string | null;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
  idempotencyKey?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentDto {
  bookingId: string;
  amount: number;
  currency?: string;
  method: string;
  transactionId?: string;
  idempotencyKey?: string;
}

export interface VerifyPaymentDto {
  transactionId?: string;
  status?: string;
}

export interface RefundPaymentDto {
  amount: number;
  reason?: string;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  bookingId: string;
  paymentId?: string | null;
  amount: number;
  currency: string;
  issuedAt: string;
  pdfUrl?: string | null;
  idempotencyKey?: string | null;
}

export interface CheckIn {
  id: string;
  bookingId: string;
  participantId?: string | null;
  actorId?: string | null;
  method: string;
  scannedAt: string;
  locationId?: string | null;
}

export interface ScanQrDto {
  token: string;
  actorId?: string;
  locationId?: string;
}

export interface ManualCheckInDto {
  bookingReference: string;
  participantId?: string;
  actorId?: string;
  locationId?: string;
}

export interface AttendanceRecord {
  id: string;
  bookingId: string;
  participantId?: string | null;
  userId?: string | null;
  status: string;
  checkedInAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
}

export interface BookingQr {
  id: string;
  bookingId: string;
  tokenHash: string;
  expiresAt?: string | null;
  scannedAt?: string | null;
  scanCount: number;
  createdAt: string;
}

export interface Family {
  id: string;
  code: string;
  leaderId: string;
  locationId?: string | null;
  maxMembers: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyMember {
  id: string;
  familyId: string;
  userId: string;
  user: User;
  relationship: string;
  isGuardian: boolean;
  joinedAt: string;
}

export interface CreateFamilyDto {
  code: string;
  maxMembers?: number;
  locationId?: string;
}

export interface AddFamilyMemberDto {
  userId: string;
  relationship: string;
  isGuardian?: boolean;
}

export interface Holiday {
  id: string;
  code: string;
  name: string;
  locationId?: string | null;
  holidayDate: string;
  isRecurring: boolean;
  recurrenceRule?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateHolidayDto {
  code: string;
  name: string;
  locationId?: string;
  holidayDate: string;
  isRecurring?: boolean;
  recurrenceRule?: string;
}

export interface Maintenance {
  id: string;
  code: string;
  title: string;
  locationId?: string | null;
  facilityId?: string | null;
  resourceId?: string | null;
  startDate: string;
  endDate: string;
  reason?: string | null;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMaintenanceDto {
  code: string;
  title: string;
  locationId?: string;
  facilityId?: string;
  resourceId?: string;
  startDate: string;
  endDate: string;
  reason?: string;
  status?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string | null;
  permissions: { role: string; permissionCode: string }[];
}

export interface Permission {
  id: string;
  code: string;
  name?: string | null;
  description?: string | null;
  createdAt: string;
}

export interface UserLocationAssignment {
  id: string;
  userId: string;
  locationId: string;
  isPrimary: boolean;
  assignedAt: string;
  assignedBy?: string | null;
}

export interface OperatingHours {
  id: string;
  locationId: string | null;
  facilityId: string | null;
  resourceId: string | null;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
  breakStart: string | null;
  breakEnd: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOperatingHoursDto {
  locationId: string;
  facilityId?: string;
  resourceId?: string;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed?: boolean;
  breakStart?: string;
  breakEnd?: string;
}

export interface UpdateOperatingHoursDto {
  facilityId?: string;
  resourceId?: string;
  dayOfWeek?: number;
  openTime?: string;
  closeTime?: string;
  isClosed?: boolean;
  breakStart?: string;
  breakEnd?: string;
}

export interface ResourceGroup {
  id: string;
  code: string;
  name: string;
  locationId: string;
  members: { id: string; resourceId: string }[];
}

export interface CreateResourceGroupDto {
  code: string;
  name: string;
  locationId: string;
  resourceIds?: string[];
}

export interface UpdateResourceGroupDto {
  name?: string;
  locationId?: string;
}

export interface AddGroupResourceDto {
  resourceId: string;
}

export interface MembershipPlan {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  price: string;
  currency: string;
  durationMonths: number;
  benefits?: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMembershipPlanDto {
  code: string;
  name: string;
  description?: string;
  price: string;
  currency?: string;
  durationMonths: number;
  benefits?: any;
  isActive?: boolean;
}

export interface Membership {
  id: string;
  planId: string;
  userId: string;
  familyId?: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageCount: number;
  plan?: MembershipPlan | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssignMembershipDto {
  userId: string;
  planId: string;
  familyId?: string;
  startDate: string;
  endDate: string;
}

export interface MembershipUsage {
  id: string;
  membershipId: string;
  bookingId?: string | null;
  usedAt: string;
  benefitType?: string | null;
  amountSaved?: string | null;
}

export interface RecordMembershipUsageDto {
  bookingId: string;
  benefitType?: string;
  amountSaved?: string;
}

export interface Refund {
  id: string;
  paymentId: string;
  amount: string;
  currency: string;
  reason?: string | null;
  status: string;
  approvedBy?: string | null;
  approvedAt?: string | null;
  processedAt?: string | null;
  createdAt: string;
}

export interface FinancialEvent {
  id: string;
  type: string;
  amount: string;
  currency: string;
  reference?: string | null;
  bookingId?: string | null;
  paymentId?: string | null;
  refundId?: string | null;
  actorId?: string | null;
  createdAt: string;
}

export interface PaymentQueryDto {
  bookingId?: string;
  customerId?: string;
  page?: number;
  limit?: number;
}

export interface Trainer {
  id: string;
  code: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  specializations?: any;
  certifications?: string | null;
  locationId: string;
  userId?: string | null;
  hireDate?: string | null;
  hourlyRate?: string | null;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrainerDto {
  code: string;
  name: string;
  email?: string;
  phone?: string;
  specializations?: string[];
  certifications?: string;
  locationId: string;
  hireDate?: string;
  hourlyRate?: string;
  isActive?: boolean;
}

/**
 * Public coach view used by the Fit website. Contact details and pay rate are
 * deliberately absent — the backend strips them from the public endpoint.
 */
export interface PublicTrainer {
  id: string;
  code: string;
  name: string;
  specializations?: any;
  certifications?: string | null;
  locationId: string;
  isActive: boolean;
}

export interface FitnessProgram {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  trainerId: string;
  locationId: string;
  category: string;
  level: string;
  durationMin: number;
  maxParticipants: number;
  pricePerSession: string;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFitnessProgramDto {
  code: string;
  name: string;
  description?: string;
  trainerId: string;
  locationId: string;
  category: string;
  level: string;
  durationMin: number;
  maxParticipants?: number;
  pricePerSession: string;
  currency?: string;
  isActive?: boolean;
}

export interface WorkoutSession {
  id: string;
  code: string;
  programId: string;
  trainerId: string;
  locationId: string;
  slotId?: string | null;
  bookingId?: string | null;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  status: string;
  priceOverride?: string | null;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkoutSessionDto {
  programId: string;
  trainerId: string;
  locationId: string;
  slotId?: string;
  startTime: string;
  endTime: string;
  capacity?: number;
  priceOverride?: string;
}

export interface WorkoutSessionAttendee {
  id: string;
  sessionId: string;
  userId: string;
  attended: boolean;
  checkInTime?: string | null;
  createdAt: string;
}

export interface MarkAttendanceDto {
  userId: string;
  attended?: boolean;
}

export interface Exercise {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  category: string;
  equipment?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExerciseDto {
  code: string;
  name: string;
  description?: string;
  category: string;
  equipment?: string;
}

export interface ExerciseInstruction {
  id: string;
  exerciseId: string;
  stepNumber: number;
  instruction: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExerciseInstructionDto {
  exerciseId: string;
  stepNumber: number;
  instruction: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface FitQueryDto {
  locationId?: string;
  trainerId?: string;
  programId?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface CafeTable {
  id: string;
  code: string;
  name: string;
  locationId: string;
  seats: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCafeTableDto {
  code: string;
  name: string;
  locationId: string;
  seats?: number;
  isActive?: boolean;
}

export interface MenuCategory {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMenuCategoryDto {
  code: string;
  name: string;
  description?: string;
  locationId: string;
  isActive?: boolean;
}

export interface MenuItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  categoryId: string;
  locationId: string;
  price: string;
  currency: string;
  isActive: boolean;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMenuItemDto {
  code: string;
  name: string;
  description?: string;
  categoryId: string;
  price: string;
  currency?: string;
  isActive?: boolean;
  isAvailable?: boolean;
}

export interface CafeOrder {
  id: string;
  code: string;
  tableId?: string | null;
  customerId?: string | null;
  locationId: string;
  status: string;
  totalAmount: string;
  currency: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCafeOrderDto {
  tableId?: string;
  customerId?: string;
  locationId: string;
}

export interface CafeOrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddOrderItemDto {
  menuItemId: string;
  quantity?: number;
  unitPrice?: string;
}

export interface CafeQueryDto {
  locationId?: string;
  tableId?: string;
  categoryId?: string;
  status?: string;
  isActive?: boolean;
  isAvailable?: boolean;
  page?: number;
  limit?: number;
}

export interface FarmZone {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  category: string;
  capacity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFarmZoneDto {
  code: string;
  name: string;
  description?: string;
  locationId: string;
  category: string;
  capacity?: number;
  isActive?: boolean;
}

export interface FarmExperience {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  zoneId?: string | null;
  durationMin: number;
  maxParticipants: number;
  pricePerPerson: string;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFarmExperienceDto {
  code: string;
  name: string;
  description?: string;
  locationId: string;
  zoneId?: string;
  durationMin?: number;
  maxParticipants?: number;
  pricePerPerson: string;
  currency?: string;
  isActive?: boolean;
}

export interface TrainingProgram {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  category: string;
  durationMin: number;
  maxParticipants: number;
  pricePerPerson: string;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrainingProgramDto {
  code: string;
  name: string;
  description?: string;
  locationId: string;
  category: string;
  durationMin?: number;
  maxParticipants?: number;
  pricePerPerson: string;
  currency?: string;
  isActive?: boolean;
}

export interface FarmVisit {
  id: string;
  code: string;
  locationId: string;
  zoneId?: string | null;
  experienceId?: string | null;
  customerId?: string | null;
  familyId?: string | null;
  visitDate: string;
  startTime: string;
  endTime: string;
  participantCount: number;
  status: string;
  totalAmount: string;
  currency: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFarmVisitDto {
  locationId: string;
  zoneId?: string;
  experienceId?: string;
  customerId?: string;
  familyId?: string;
  visitDate: string;
  startTime: string;
  endTime: string;
  participantCount?: number;
}

export interface UpdateFarmVisitDto {
  status?: string;
  paymentStatus?: string;
}

export interface FarmTrainingSession {
  id: string;
  code: string;
  programId: string;
  experienceId?: string | null;
  locationId: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  status: string;
  pricePerPerson?: string | null;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFarmTrainingSessionDto {
  programId: string;
  experienceId?: string;
  locationId: string;
  startTime: string;
  endTime: string;
  capacity?: number;
  pricePerPerson?: string;
}

export interface FarmTrainingAttendee {
  id: string;
  sessionId: string;
  userId: string;
  attended: boolean;
  checkInTime?: string | null;
  createdAt: string;
}

export interface MarkFarmTrainingAttendanceDto {
  userId: string;
  attended?: boolean;
}

export interface FarmQueryDto {
  locationId?: string;
  zoneId?: string;
  category?: string;
  status?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductCategory {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductCategoryDto {
  code: string;
  name: string;
  description?: string;
  locationId: string;
  isActive?: boolean;
}

export interface Product {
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
  createdAt: string;
  updatedAt: string;
}

/**
 * Public storefront view of a product. Cost price and reorder level are
 * stripped by the backend for the public catalogue endpoint.
 */
export interface PublicProduct {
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

export interface CreateProductDto {
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  categoryId: string;
  locationId: string;
  price: string;
  costPrice?: string;
  stockQuantity?: number;
  minStockLevel?: number;
  isActive?: boolean;
  isAvailable?: boolean;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  categoryId?: string;
  price?: string;
  costPrice?: string;
  stockQuantity?: number;
  minStockLevel?: number;
  isActive?: boolean;
  isAvailable?: boolean;
}

export interface Inventory {
  id: string;
  productId: string;
  locationId: string;
  quantity: number;
  reservedQty: number;
  lastCounted?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInventoryDto {
  productId: string;
  locationId: string;
  quantity?: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  locationId: string;
  type: string;
  quantity: number;
  reason?: string | null;
  referenceId?: string | null;
  performedBy?: string | null;
  createdAt: string;
}

export interface CreateStockMovementDto {
  productId: string;
  type: string;
  quantity: number;
  reason?: string;
  referenceId?: string;
  performedBy?: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  locationId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSupplierDto {
  code: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  locationId: string;
  isActive?: boolean;
}

export interface UpdateSupplierDto {
  name?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  isActive?: boolean;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  locationId: string;
  status: string;
  totalAmount: string;
  currency: string;
  orderDate: string;
  expectedDate?: string | null;
  receivedDate?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePurchaseOrderDto {
  supplierId: string;
  locationId: string;
  orderDate: string;
  expectedDate?: string;
}

export interface CreatePurchaseOrderItemDto {
  productId: string;
  quantity: number;
  unitPrice: string;
}

export interface PurchaseOrderItem {
  id: string;
  poId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  receivedQty: number;
  createdAt: string;
  updatedAt: string;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerId?: string | null;
  locationId: string;
  status: string;
  paymentStatus: string;
  totalAmount: string;
  currency: string;
  orderDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSalesOrderDto {
  customerId?: string;
  locationId: string;
}

export interface CreateSalesOrderItemDto {
  productId: string;
  quantity: number;
  unitPrice?: string;
}

export interface SalesOrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReturn {
  id: string;
  returnNumber: string;
  orderId: string;
  customerId?: string | null;
  locationId: string;
  reason?: string | null;
  status: string;
  refundAmount: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductReturnDto {
  orderId: string;
  customerId?: string;
  locationId: string;
  reason?: string;
}

export interface CreateProductReturnItemDto {
  productId: string;
  quantity: number;
  unitPrice?: string;
}

export interface ProductReturnItem {
  id: string;
  returnId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateSalesOrderDto {
  status?: string;
  paymentStatus?: string;
}

export interface ShopQueryDto {
  locationId?: string;
  categoryId?: string;
  status?: string;
  type?: string;
  isActive?: boolean;
  isAvailable?: boolean;
  page?: number;
  limit?: number;
}

export interface StaffAssignment {
  id: string;
  userId: string;
  locationId: string;
  role: string;
  isPrimary: boolean;
  assignedAt: string;
  assignedBy?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStaffAssignmentDto {
  userId: string;
  locationId: string;
  role: string;
  isPrimary?: boolean;
  isActive?: boolean;
}

export interface UpdateStaffAssignmentDto {
  role?: string;
  isPrimary?: boolean;
  isActive?: boolean;
}

export interface StaffAssignmentQueryDto {
  locationId?: string;
  userId?: string;
  role?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface Incident {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  locationId: string;
  facilityId?: string | null;
  reportedBy: string;
  status: string;
  severity: string;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIncidentDto {
  code: string;
  title: string;
  description?: string;
  locationId: string;
  facilityId?: string;
  severity: string;
  status?: string;
}

export interface UpdateIncidentDto {
  title?: string;
  description?: string;
  facilityId?: string;
  status?: string;
  severity?: string;
}

export interface ResolveIncidentDto {
  status: string;
  resolutionNotes?: string;
}

export interface IncidentQueryDto {
  locationId?: string;
  facilityId?: string;
  status?: string;
  severity?: string;
  page?: number;
  limit?: number;
}

export interface Notification {
  id: string;
  userId?: string | null;
  bookingId?: string | null;
  type: string;
  channel: string;
  recipient?: string | null;
  subject?: string | null;
  content?: string | null;
  status: string;
  sentAt?: string | null;
  createdAt: string;
}

export interface CreateNotificationDto {
  userId?: string;
  bookingId?: string;
  type: string;
  channel: string;
  recipient?: string;
  subject?: string;
  content: string;
  status?: string;
}

export interface NotificationPreference {
  id: string;
  userId: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  inApp: boolean;
  bookingCreated: boolean;
  holdExpiring: boolean;
  bookingConfirmed: boolean;
  paymentRecorded: boolean;
  paymentVerified: boolean;
  receiptGenerated: boolean;
  bookingCancelled: boolean;
  bookingRescheduled: boolean;
  maintenanceClosure: boolean;
  reminder: boolean;
  checkIn: boolean;
  membershipExpiry: boolean;
  orderConfirmation: boolean;
  orderStatus: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNotificationPreferenceDto {
  userId: string;
  email?: boolean;
  sms?: boolean;
  whatsapp?: boolean;
  inApp?: boolean;
  bookingCreated?: boolean;
  holdExpiring?: boolean;
  bookingConfirmed?: boolean;
  paymentRecorded?: boolean;
  paymentVerified?: boolean;
  receiptGenerated?: boolean;
  bookingCancelled?: boolean;
  bookingRescheduled?: boolean;
  maintenanceClosure?: boolean;
  reminder?: boolean;
  checkIn?: boolean;
  membershipExpiry?: boolean;
  orderConfirmation?: boolean;
  orderStatus?: boolean;
}

export interface UpdateNotificationPreferenceDto {
  email?: boolean;
  sms?: boolean;
  whatsapp?: boolean;
  inApp?: boolean;
  bookingCreated?: boolean;
  holdExpiring?: boolean;
  bookingConfirmed?: boolean;
  paymentRecorded?: boolean;
  paymentVerified?: boolean;
  receiptGenerated?: boolean;
  bookingCancelled?: boolean;
  bookingRescheduled?: boolean;
  maintenanceClosure?: boolean;
  reminder?: boolean;
  checkIn?: boolean;
  membershipExpiry?: boolean;
  orderConfirmation?: boolean;
  orderStatus?: boolean;
}

export interface NotificationDelivery {
  id: string;
  notificationId: string;
  userId?: string | null;
  channel: string;
  recipient: string;
  status: string;
  providerRef?: string | null;
  errorMessage?: string | null;
  sentAt?: string | null;
  createdAt: string;
}

export interface CreateNotificationDeliveryDto {
  notificationId: string;
  userId?: string;
  channel: string;
  recipient: string;
  status?: string;
  providerRef?: string;
  errorMessage?: string;
  sentAt?: string;
}

export interface OutboxEvent {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: any;
  status: string;
  publishedAt?: string | null;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOutboxEventDto {
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: any;
  status?: string;
}

export interface OutboxEventQueryDto {
  aggregateType?: string;
  aggregateId?: string;
  eventType?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface BookingAnalyticsResponse {
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  noShowBookings: number;
  totalRevenue: string;
  totalRefunded: string;
  netRevenue: string;
  averageBookingValue: string;
  occupancyRate: string;
  byStatus: { status: string; count: number }[];
  byType: { type: string; count: number }[];
  byDay: { date: string; count: number; revenue: string }[];
}

export interface CapacityAnalyticsResponse {
  totalCapacity: number;
  consumedCapacity: number;
  remainingCapacity: number;
  utilizationRate: string;
  bySlot: { slotId: string; startTime: string; endTime: string; capacity: number; consumed: number; remaining: number }[];
  byResource: { resourceId: string; name: string; capacity: number; consumed: number; utilization: string }[];
}

export interface RevenueAnalyticsResponse {
  totalRevenue: string;
  totalRefunded: string;
  netRevenue: string;
  byPaymentMethod: { method: string; amount: string; count: number }[];
  byPaymentStatus: { status: string; amount: string; count: number }[];
  byDay: { date: string; revenue: string; refunded: string; net: string }[];
  byLocation: { locationId: string; name: string; revenue: string }[];
}

export interface MemberAnalyticsResponse {
  totalMembers: number;
  activeMembers: number;
  expiredMembers: number;
  expiringSoon: number;
  byPlan: { planId: string; planName: string; count: number }[];
  usageByDay: { date: string; count: number }[];
}

export interface CafeAnalyticsResponse {
  totalOrders: number;
  totalRevenue: string;
  averageOrderValue: string;
  byStatus: { status: string; count: number }[];
  byDay: { date: string; count: number; revenue: string }[];
  topItems: { itemId: string; name: string; quantity: number; revenue: string }[];
}

export interface FarmAnalyticsResponse {
  totalVisits: number;
  totalParticipants: number;
  totalTrainingSessions: number;
  totalTrainingAttendees: number;
  byStatus: { status: string; count: number }[];
  byZone: { zoneId: string; name: string; visits: number }[];
  byDay: { date: string; visits: number }[];
}

export interface ShopAnalyticsResponse {
  totalOrders: number;
  totalRevenue: string;
  totalRefunded: string;
  netRevenue: string;
  byStatus: { status: string; count: number }[];
  byPaymentStatus: { status: string; amount: string; count: number }[];
  topProducts: { productId: string; name: string; quantity: number; revenue: string }[];
  lowStock: { productId: string; name: string; sku: string; stock: number; minStock: number }[];
}

export interface AnalyticsQueryDto {
  startDate?: string;
  endDate?: string;
  locationId?: string;
  businessArea?: string;
  facilityId?: string;
  bookingType?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  staffId?: string;
}

export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  description?: string | null;
  category: string;
  isPublic: boolean;
  updatedBy?: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface CreateSystemSettingDto {
  key: string;
  value: string;
  description?: string;
  category: string;
  isPublic?: boolean;
}

export interface UpdateSystemSettingDto {
  value?: string;
  description?: string;
  category?: string;
  isPublic?: boolean;
}

export interface SystemSettingQueryDto {
  category?: string;
  isPublic?: boolean;
  page?: number;
  limit?: number;
}

export interface BackgroundJob {
  name: string;
  description: string;
  schedule: string;
  status: string;
  lastRun?: string | null;
}

export interface HealthStatus {
  success: boolean;
  service: string;
  status: string;
  databaseStatus: string;
  timestamp: string;
  responseTimeMs?: number;
}
