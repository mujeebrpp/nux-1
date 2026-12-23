import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  HealthResponse,
  DatabaseHealthResponse,
  User,
  CreateUserDto,
  UpdateUserDto,
  AuthResponse,
  LoginDto,
  RegisterDto,
  ApiError,
  Paged,
  Location,
  CreateLocationDto,
  Facility,
  CreateFacilityDto,
  Resource,
  CreateResourceDto,
  Slot,
  AvailabilitySlot,
  BookingCategory,
  BookingPackage,
  Booking,
  CreateBookingDto,
  ConfirmBookingDto,
  CancelBookingDto,
  RescheduleBookingDto,
  ReservationHold,
  CreateReservationHoldDto,
  Payment,
  CreatePaymentDto,
  VerifyPaymentDto,
  RefundPaymentDto,
  Receipt,
  CheckIn,
  ScanQrDto,
  ManualCheckInDto,
  AttendanceRecord,
  Family,
  FamilyMember,
  CreateFamilyDto,
  AddFamilyMemberDto,
  Holiday,
  CreateHolidayDto,
  Maintenance,
  CreateMaintenanceDto,
  OperatingHours,
  CreateOperatingHoursDto,
  UpdateOperatingHoursDto,
  ResourceGroup,
  CreateResourceGroupDto,
  UpdateResourceGroupDto,
  AddGroupResourceDto,
  MembershipPlan,
  CreateMembershipPlanDto,
  Membership,
  AssignMembershipDto,
  MembershipUsage,
  RecordMembershipUsageDto,
  Refund,
  FinancialEvent,
  PaymentQueryDto,
  Trainer,
  CreateTrainerDto,
  PublicTrainer,
  FitnessProgram,
  CreateFitnessProgramDto,
  WorkoutSession,
  CreateWorkoutSessionDto,
  WorkoutSessionAttendee,
  MarkAttendanceDto,
  Exercise,
  CreateExerciseDto,
  ExerciseInstruction,
  CreateExerciseInstructionDto,
  FitQueryDto,
  CafeTable,
  CreateCafeTableDto,
  MenuCategory,
  CreateMenuCategoryDto,
  MenuItem,
  CreateMenuItemDto,
  CafeOrder,
  CreateCafeOrderDto,
  CafeOrderItem,
  AddOrderItemDto,
  CafeQueryDto,
  FarmZone,
  CreateFarmZoneDto,
  FarmExperience,
  CreateFarmExperienceDto,
  TrainingProgram,
  CreateTrainingProgramDto,
  FarmVisit,
  CreateFarmVisitDto,
  UpdateFarmVisitDto,
  FarmTrainingSession,
  CreateFarmTrainingSessionDto,
  FarmTrainingAttendee,
  MarkFarmTrainingAttendanceDto,
  FarmQueryDto,
  ProductCategory,
  CreateProductCategoryDto,
  Product,
  PublicProduct,
  CreateProductDto,
  UpdateProductDto,
  Inventory,
  CreateInventoryDto,
  StockMovement,
  CreateStockMovementDto,
  Supplier,
  CreateSupplierDto,
  UpdateSupplierDto,
  PurchaseOrder,
  CreatePurchaseOrderDto,
  CreatePurchaseOrderItemDto,
  PurchaseOrderItem,
  SalesOrder,
  CreateSalesOrderDto,
  CreateSalesOrderItemDto,
  SalesOrderItem,
  ProductReturn,
  CreateProductReturnDto,
  CreateProductReturnItemDto,
  ProductReturnItem,
  UpdateSalesOrderDto,
  ShopQueryDto,
  StaffAssignment,
  CreateStaffAssignmentDto,
  UpdateStaffAssignmentDto,
  StaffAssignmentQueryDto,
  Incident,
  CreateIncidentDto,
  UpdateIncidentDto,
  ResolveIncidentDto,
  IncidentQueryDto,
  Notification,
  CreateNotificationDto,
  NotificationPreference,
  CreateNotificationPreferenceDto,
  UpdateNotificationPreferenceDto,
  NotificationDelivery,
  CreateNotificationDeliveryDto,
  OutboxEvent,
  CreateOutboxEventDto,
  OutboxEventQueryDto,
  BookingAnalyticsResponse,
  CapacityAnalyticsResponse,
  RevenueAnalyticsResponse,
  MemberAnalyticsResponse,
  CafeAnalyticsResponse,
  FarmAnalyticsResponse,
  ShopAnalyticsResponse,
  AnalyticsQueryDto,
} from '../models/api.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly apiUrl: string = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private handleError = (error: HttpErrorResponse) => {
    let apiError: ApiError;
    if (error.error instanceof ErrorEvent) {
      apiError = {
        code: 'INTERNAL_SERVER_ERROR',
        message: error.message,
        details: {},
        timestamp: new Date().toISOString(),
        path: '',
      };
    } else {
      const body = error.error as any;
      apiError = body?.error ?? {
        code: String(error.status),
        message: body?.message ?? 'Request failed',
        details: {},
        timestamp: new Date().toISOString(),
        path: '',
      };
    }
    return throwError(() => apiError);
  };

  // ---- Health ----
  getHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(`${this.apiUrl}/health`).pipe(catchError(this.handleError));
  }

  getDatabaseHealth(): Observable<DatabaseHealthResponse> {
    return this.http
      .get<DatabaseHealthResponse>(`${this.apiUrl}/health/database`)
      .pipe(catchError(this.handleError));
  }

  // ---- Auth ----
  login(dto: LoginDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, dto).pipe(catchError(this.handleError));
  }

  register(dto: RegisterDto): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/auth/register`, dto).pipe(catchError(this.handleError));
  }

  refresh(refreshToken: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/refresh`, { refreshToken })
      .pipe(catchError(this.handleError));
  }

  logout(refreshToken?: string): Observable<void> {
    return this.http
      .post<void>(`${this.apiUrl}/auth/logout`, { refreshToken })
      .pipe(catchError(this.handleError));
  }

  // ---- Users ----
  createUser(dto: CreateUserDto): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, dto).pipe(catchError(this.handleError));
  }

  listUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(catchError(this.handleError));
  }

  getUser(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`).pipe(catchError(this.handleError));
  }

  updateUser(id: string, dto: UpdateUserDto): Observable<User> {
    return this.http
      .put<User>(`${this.apiUrl}/users/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/users/${id}`).pipe(catchError(this.handleError));
  }

  // ---- Locations ----
  listLocations(params?: { code?: string; isActive?: boolean; page?: number; limit?: number }): Observable<Paged<Location>> {
    let httpParams = new HttpParams();
    if (params?.code) httpParams = httpParams.set('code', params.code);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Location>>(`${this.apiUrl}/locations`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getLocation(id: string): Observable<Location> {
    return this.http.get<Location>(`${this.apiUrl}/locations/${id}`).pipe(catchError(this.handleError));
  }

  createLocation(dto: CreateLocationDto): Observable<Location> {
    return this.http.post<Location>(`${this.apiUrl}/locations`, dto).pipe(catchError(this.handleError));
  }

  updateLocation(id: string, dto: Partial<CreateLocationDto>): Observable<Location> {
    return this.http.put<Location>(`${this.apiUrl}/locations/${id}`, dto).pipe(catchError(this.handleError));
  }

  deleteLocation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/locations/${id}`).pipe(catchError(this.handleError));
  }

  // ---- Facilities ----
  listFacilities(params?: {
    locationId?: string;
    category?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<Facility>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Facility>>(`${this.apiUrl}/facilities`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getFacility(id: string): Observable<Facility> {
    return this.http.get<Facility>(`${this.apiUrl}/facilities/${id}`).pipe(catchError(this.handleError));
  }

  createFacility(dto: CreateFacilityDto): Observable<Facility> {
    return this.http.post<Facility>(`${this.apiUrl}/facilities`, dto).pipe(catchError(this.handleError));
  }

  updateFacility(id: string, dto: Partial<CreateFacilityDto>): Observable<Facility> {
    return this.http.put<Facility>(`${this.apiUrl}/facilities/${id}`, dto).pipe(catchError(this.handleError));
  }

  deleteFacility(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/facilities/${id}`).pipe(catchError(this.handleError));
  }

  // ---- Resources ----
  listResources(params?: {
    facilityId?: string;
    category?: string;
    isActive?: boolean;
    underMaintenance?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<Resource>> {
    let httpParams = new HttpParams();
    if (params?.facilityId) httpParams = httpParams.set('facilityId', params.facilityId);
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.underMaintenance !== undefined)
      httpParams = httpParams.set('underMaintenance', String(params.underMaintenance));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Resource>>(`${this.apiUrl}/resources`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getResource(id: string): Observable<Resource> {
    return this.http.get<Resource>(`${this.apiUrl}/resources/${id}`).pipe(catchError(this.handleError));
  }

  createResource(dto: CreateResourceDto): Observable<Resource> {
    return this.http.post<Resource>(`${this.apiUrl}/resources`, dto).pipe(catchError(this.handleError));
  }

  updateResource(id: string, dto: Partial<CreateResourceDto>): Observable<Resource> {
    return this.http.put<Resource>(`${this.apiUrl}/resources/${id}`, dto).pipe(catchError(this.handleError));
  }

  deleteResource(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/resources/${id}`).pipe(catchError(this.handleError));
  }

  // ---- Slots / Availability ----
  listSlots(params?: {
    locationId?: string;
    date?: string;
    resourceId?: string;
    isAvailable?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<Slot>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.date) httpParams = httpParams.set('date', params.date);
    if (params?.resourceId) httpParams = httpParams.set('resourceId', params.resourceId);
    if (params?.isAvailable !== undefined) httpParams = httpParams.set('isAvailable', String(params.isAvailable));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http.get<Paged<Slot>>(`${this.apiUrl}/scheduling/slots`, { params: httpParams }).pipe(catchError(this.handleError));
  }

  getSlot(id: string): Observable<Slot> {
    return this.http.get<Slot>(`${this.apiUrl}/scheduling/slots/${id}`).pipe(catchError(this.handleError));
  }

  availability(params: {
    locationId: string;
    date: string;
    participants?: number;
    category?: string;
  }): Observable<AvailabilitySlot[]> {
    let httpParams = new HttpParams();
    httpParams = httpParams.set('locationId', params.locationId);
    httpParams = httpParams.set('date', params.date);
    if (params.participants) httpParams = httpParams.set('participants', String(params.participants));
    if (params.category) httpParams = httpParams.set('category', params.category);
    return this.http
      .get<AvailabilitySlot[]>(`${this.apiUrl}/availability`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  validateAvailability(slotId: string, participants?: number, resourceIds?: string[]): Observable<any> {
    let httpParams = new HttpParams();
    if (participants) httpParams = httpParams.set('participants', String(participants));
    if (resourceIds) httpParams = httpParams.set('resourceIds', resourceIds.join(','));
    return this.http
      .post(`${this.apiUrl}/availability/validate`, { slotId, participants, resourceIds }, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  // ---- Booking catalog ----
  listCategories(params?: { page?: number; limit?: number }): Observable<Paged<BookingCategory>> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<BookingCategory>>(`${this.apiUrl}/booking-catalog/categories`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getCategory(id: string): Observable<BookingCategory> {
    return this.http
      .get<BookingCategory>(`${this.apiUrl}/booking-catalog/categories/${id}`)
      .pipe(catchError(this.handleError));
  }

  listPackages(params?: { page?: number; limit?: number }): Observable<Paged<BookingPackage>> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<BookingPackage>>(`${this.apiUrl}/booking-catalog/packages`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getPackage(id: string): Observable<BookingPackage> {
    return this.http
      .get<BookingPackage>(`${this.apiUrl}/booking-catalog/packages/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ---- Bookings ----
  listBookings(params?: {
    locationId?: string;
    customerId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<Booking>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.customerId) httpParams = httpParams.set('customerId', params.customerId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Booking>>(`${this.apiUrl}/bookings`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getBooking(id: string): Observable<Booking> {
    return this.http.get<Booking>(`${this.apiUrl}/bookings/${id}`).pipe(catchError(this.handleError));
  }

  createBooking(dto: CreateBookingDto): Observable<Booking> {
    return this.http.post<Booking>(`${this.apiUrl}/bookings`, dto).pipe(catchError(this.handleError));
  }

  confirmBooking(id: string, dto?: ConfirmBookingDto): Observable<Booking> {
    return this.http
      .post<Booking>(`${this.apiUrl}/bookings/${id}/confirm`, dto ?? {})
      .pipe(catchError(this.handleError));
  }

  cancelBooking(id: string, dto: CancelBookingDto): Observable<Booking> {
    return this.http
      .post<Booking>(`${this.apiUrl}/bookings/${id}/cancel`, dto)
      .pipe(catchError(this.handleError));
  }

  rescheduleBooking(id: string, dto: RescheduleBookingDto): Observable<Booking> {
    return this.http
      .post<Booking>(`${this.apiUrl}/bookings/${id}/reschedule`, dto)
      .pipe(catchError(this.handleError));
  }

  getBookingReceipts(id: string): Observable<Receipt[]> {
    return this.http.get<Receipt[]>(`${this.apiUrl}/bookings/${id}/receipts`).pipe(catchError(this.handleError));
  }

  generateBookingReceipt(id: string): Observable<Receipt> {
    return this.http.post<Receipt>(`${this.apiUrl}/bookings/${id}/receipts`, {}).pipe(catchError(this.handleError));
  }

  // ---- Reservation holds ----
  createHold(dto: CreateReservationHoldDto): Observable<ReservationHold> {
    return this.http
      .post<ReservationHold>(`${this.apiUrl}/reservations/holds`, dto)
      .pipe(catchError(this.handleError));
  }

  getHold(id: string): Observable<ReservationHold> {
    return this.http.get<ReservationHold>(`${this.apiUrl}/reservations/holds/${id}`).pipe(catchError(this.handleError));
  }

  confirmHold(id: string, bookingReference?: string): Observable<ReservationHold> {
    return this.http
      .post<ReservationHold>(`${this.apiUrl}/reservations/holds/${id}/confirm`, { bookingReference })
      .pipe(catchError(this.handleError));
  }

  releaseHold(id: string, reason?: string): Observable<ReservationHold> {
    return this.http
      .post<ReservationHold>(`${this.apiUrl}/reservations/holds/${id}/release`, { reason })
      .pipe(catchError(this.handleError));
  }

  // ---- Check-in ----
  generateQr(bookingId: string): Observable<any> {
    return this.http
      .post(`${this.apiUrl}/check-in/qr/generate`, { bookingId })
      .pipe(catchError(this.handleError));
  }

  scanQr(dto: ScanQrDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/check-in/scan`, dto).pipe(catchError(this.handleError));
  }

  manualCheckIn(dto: ManualCheckInDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/check-in/manual`, dto).pipe(catchError(this.handleError));
  }

  getAttendance(bookingId: string): Observable<AttendanceRecord[]> {
    return this.http
      .get<AttendanceRecord[]>(`${this.apiUrl}/check-in/bookings/${bookingId}/attendance`)
      .pipe(catchError(this.handleError));
  }

  completeBooking(id: string, noShow?: boolean): Observable<Booking> {
    return this.http
      .post<Booking>(`${this.apiUrl}/check-in/bookings/${id}/complete`, { noShow })
      .pipe(catchError(this.handleError));
  }

  // ---- Families ----
  listFamilies(params?: { locationId?: string; isActive?: boolean; page?: number; limit?: number }): Observable<Paged<Family>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Family>>(`${this.apiUrl}/families`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  getFamily(id: string): Observable<Family> {
    return this.http.get<Family>(`${this.apiUrl}/families/${id}`).pipe(catchError(this.handleError));
  }

  createFamily(dto: CreateFamilyDto): Observable<Family> {
    return this.http.post<Family>(`${this.apiUrl}/families`, dto).pipe(catchError(this.handleError));
  }

  updateFamily(id: string, dto: Partial<CreateFamilyDto>): Observable<Family> {
    return this.http.put<Family>(`${this.apiUrl}/families/${id}`, dto).pipe(catchError(this.handleError));
  }

  deleteFamily(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/families/${id}`).pipe(catchError(this.handleError));
  }

  addFamilyMember(familyId: string, dto: AddFamilyMemberDto): Observable<FamilyMember> {
    return this.http
      .post<FamilyMember>(`${this.apiUrl}/families/${familyId}/members`, dto)
      .pipe(catchError(this.handleError));
  }

  updateFamilyMember(familyId: string, memberId: string, dto: { relationship?: string; isGuardian?: boolean }): Observable<FamilyMember> {
    return this.http
      .patch<FamilyMember>(`${this.apiUrl}/families/${familyId}/members/${memberId}`, dto)
      .pipe(catchError(this.handleError));
  }

  removeFamilyMember(familyId: string, memberId: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/families/${familyId}/members/${memberId}`)
      .pipe(catchError(this.handleError));
  }

  // ---- Holidays ----
  listHolidays(params?: { locationId?: string; page?: number; limit?: number }): Observable<Paged<Holiday>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Holiday>>(`${this.apiUrl}/holidays`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createHoliday(dto: CreateHolidayDto): Observable<Holiday> {
    return this.http.post<Holiday>(`${this.apiUrl}/holidays`, dto).pipe(catchError(this.handleError));
  }

  // ---- Maintenance ----
  listMaintenance(params?: { page?: number; limit?: number }): Observable<Paged<Maintenance>> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Maintenance>>(`${this.apiUrl}/maintenance`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createMaintenance(dto: CreateMaintenanceDto): Observable<Maintenance> {
    return this.http.post<Maintenance>(`${this.apiUrl}/maintenance`, dto).pipe(catchError(this.handleError));
  }

  // ---- Operating Hours ----
  listOperatingHours(params?: {
    locationId?: string;
    facilityId?: string;
    resourceId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<OperatingHours>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.facilityId) httpParams = httpParams.set('facilityId', params.facilityId);
    if (params?.resourceId) httpParams = httpParams.set('resourceId', params.resourceId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<OperatingHours>>(`${this.apiUrl}/operating-hours`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createOperatingHours(dto: CreateOperatingHoursDto): Observable<OperatingHours> {
    return this.http
      .post<OperatingHours>(`${this.apiUrl}/operating-hours`, dto)
      .pipe(catchError(this.handleError));
  }

  getOperatingHours(id: string): Observable<OperatingHours> {
    return this.http
      .get<OperatingHours>(`${this.apiUrl}/operating-hours/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateOperatingHours(id: string, dto: UpdateOperatingHoursDto): Observable<OperatingHours> {
    return this.http
      .put<OperatingHours>(`${this.apiUrl}/operating-hours/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  deleteOperatingHours(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/operating-hours/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ---- Resource Groups ----
  listResourceGroups(params?: {
    locationId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<ResourceGroup>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<ResourceGroup>>(`${this.apiUrl}/resource-groups`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createResourceGroup(dto: CreateResourceGroupDto): Observable<ResourceGroup> {
    return this.http
      .post<ResourceGroup>(`${this.apiUrl}/resource-groups`, dto)
      .pipe(catchError(this.handleError));
  }

  getResourceGroup(id: string): Observable<ResourceGroup> {
    return this.http
      .get<ResourceGroup>(`${this.apiUrl}/resource-groups/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateResourceGroup(id: string, dto: UpdateResourceGroupDto): Observable<ResourceGroup> {
    return this.http
      .put<ResourceGroup>(`${this.apiUrl}/resource-groups/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  deleteResourceGroup(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/resource-groups/${id}`)
      .pipe(catchError(this.handleError));
  }

  addGroupResource(groupId: string, dto: AddGroupResourceDto): Observable<ResourceGroup> {
    return this.http
      .post<ResourceGroup>(`${this.apiUrl}/resource-groups/${groupId}/resources`, dto)
      .pipe(catchError(this.handleError));
  }

  removeGroupResource(groupId: string, resourceId: string): Observable<void> {
    return this.http
      .delete<void>(
        `${this.apiUrl}/resource-groups/${groupId}/resources/${resourceId}`,
      )
      .pipe(catchError(this.handleError));
  }

  // ---- Membership Plans ----
  listMembershipPlans(): Observable<MembershipPlan[]> {
    return this.http
      .get<MembershipPlan[]>(`${this.apiUrl}/memberships/plans`)
      .pipe(catchError(this.handleError));
  }

  createMembershipPlan(dto: CreateMembershipPlanDto): Observable<MembershipPlan> {
    return this.http
      .post<MembershipPlan>(`${this.apiUrl}/memberships/plans`, dto)
      .pipe(catchError(this.handleError));
  }

  // ---- Memberships ----
  listMemberships(params?: {
    userId?: string;
    familyId?: string;
    planId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<Membership>> {
    let httpParams = new HttpParams();
    if (params?.userId) httpParams = httpParams.set('userId', params.userId);
    if (params?.familyId) httpParams = httpParams.set('familyId', params.familyId);
    if (params?.planId) httpParams = httpParams.set('planId', params.planId);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Membership>>(`${this.apiUrl}/memberships`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  assignMembership(dto: AssignMembershipDto): Observable<Membership> {
    return this.http
      .post<Membership>(`${this.apiUrl}/memberships`, dto)
      .pipe(catchError(this.handleError));
  }

  getMyMembership(): Observable<Membership> {
    return this.http
      .get<Membership>(`${this.apiUrl}/memberships/me`)
      .pipe(catchError(this.handleError));
  }

  getMembership(id: string): Observable<Membership> {
    return this.http
      .get<Membership>(`${this.apiUrl}/memberships/${id}`)
      .pipe(catchError(this.handleError));
  }

  deactivateMembership(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/memberships/${id}`)
      .pipe(catchError(this.handleError));
  }

  recordMembershipUsage(
    membershipId: string,
    dto: RecordMembershipUsageDto,
  ): Observable<MembershipUsage> {
    return this.http
      .post<MembershipUsage>(
        `${this.apiUrl}/memberships/${membershipId}/usage`,
        dto,
      )
      .pipe(catchError(this.handleError));
  }

  listMembershipUsage(
    membershipId: string,
    params?: { page?: number; limit?: number },
  ): Observable<Paged<MembershipUsage>> {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<MembershipUsage>>(
        `${this.apiUrl}/memberships/${membershipId}/usage`,
        { params: httpParams },
      )
      .pipe(catchError(this.handleError));
  }

  // ---- Payments ----
  listPayments(params?: {
    bookingId?: string;
    customerId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<Payment>> {
    let httpParams = new HttpParams();
    if (params?.bookingId) httpParams = httpParams.set('bookingId', params.bookingId);
    if (params?.customerId) httpParams = httpParams.set('customerId', params.customerId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Payment>>(`${this.apiUrl}/payments`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createPayment(dto: CreatePaymentDto): Observable<Payment> {
    return this.http
      .post<Payment>(`${this.apiUrl}/payments`, dto)
      .pipe(catchError(this.handleError));
  }

  getPayment(id: string): Observable<Payment> {
    return this.http
      .get<Payment>(`${this.apiUrl}/payments/${id}`)
      .pipe(catchError(this.handleError));
  }

  verifyPayment(id: string, dto: VerifyPaymentDto): Observable<Payment> {
    return this.http
      .post<Payment>(`${this.apiUrl}/payments/${id}/verify`, dto)
      .pipe(catchError(this.handleError));
  }

  refundPayment(id: string, dto: RefundPaymentDto): Observable<Refund> {
    return this.http
      .post<Refund>(`${this.apiUrl}/payments/${id}/refund`, dto)
      .pipe(catchError(this.handleError));
  }

  approveRefund(refundId: string): Observable<Refund> {
    return this.http
      .post<Refund>(`${this.apiUrl}/payments/${refundId}/approve`, {})
      .pipe(catchError(this.handleError));
  }

  completeRefund(refundId: string): Observable<Refund> {
    return this.http
      .post<Refund>(`${this.apiUrl}/payments/${refundId}/complete`, {})
      .pipe(catchError(this.handleError));
  }

  rejectRefund(refundId: string, reason?: string): Observable<Refund> {
    let httpParams = new HttpParams();
    if (reason) httpParams = httpParams.set('reason', reason);
    return this.http
      .post<Refund>(
        `${this.apiUrl}/payments/${refundId}/reject`,
        {},
        { params: httpParams },
      )
      .pipe(catchError(this.handleError));
  }

  generateReceipt(bookingId: string, idempotencyKey?: string): Observable<Receipt> {
    let httpParams = new HttpParams();
    if (idempotencyKey) httpParams = httpParams.set('idempotencyKey', idempotencyKey);
    return this.http
      .post<Receipt>(
        `${this.apiUrl}/payments/${bookingId}/receipts`,
        {},
        { params: httpParams },
      )
      .pipe(catchError(this.handleError));
  }

  getReceipts(bookingId: string): Observable<Receipt[]> {
    return this.http
      .get<Receipt[]>(`${this.apiUrl}/payments/${bookingId}/receipts`)
      .pipe(catchError(this.handleError));
  }

  listFinancialEvents(params?: {
    bookingId?: string;
    paymentId?: string;
    refundId?: string;
    type?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<FinancialEvent>> {
    let httpParams = new HttpParams();
    if (params?.bookingId) httpParams = httpParams.set('bookingId', params.bookingId);
    if (params?.paymentId) httpParams = httpParams.set('paymentId', params.paymentId);
    if (params?.refundId) httpParams = httpParams.set('refundId', params.refundId);
    if (params?.type) httpParams = httpParams.set('type', params.type);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<FinancialEvent>>(`${this.apiUrl}/financial-events`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  // ---- Fit ----
  listTrainers(params?: {
    locationId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<Trainer>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Trainer>>(`${this.apiUrl}/fit/trainers`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createTrainer(dto: CreateTrainerDto): Observable<Trainer> {
    return this.http
      .post<Trainer>(`${this.apiUrl}/fit/trainers`, dto)
      .pipe(catchError(this.handleError));
  }

  getTrainer(id: string): Observable<Trainer> {
    return this.http
      .get<Trainer>(`${this.apiUrl}/fit/trainers/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateTrainer(id: string, dto: Partial<CreateTrainerDto>): Observable<Trainer> {
    return this.http
      .put<Trainer>(`${this.apiUrl}/fit/trainers/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listPrograms(params?: {
    locationId?: string;
    trainerId?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<FitnessProgram>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.trainerId) httpParams = httpParams.set('trainerId', params.trainerId);
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<FitnessProgram>>(`${this.apiUrl}/fit/programs`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createProgram(dto: CreateFitnessProgramDto): Observable<FitnessProgram> {
    return this.http
      .post<FitnessProgram>(`${this.apiUrl}/fit/programs`, dto)
      .pipe(catchError(this.handleError));
  }

  getProgram(id: string): Observable<FitnessProgram> {
    return this.http
      .get<FitnessProgram>(`${this.apiUrl}/fit/programs/${id}`)
      .pipe(catchError(this.handleError));
  }

  listSessions(params?: {
    locationId?: string;
    trainerId?: string;
    programId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<WorkoutSession>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.trainerId) httpParams = httpParams.set('trainerId', params.trainerId);
    if (params?.programId) httpParams = httpParams.set('programId', params.programId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<WorkoutSession>>(`${this.apiUrl}/fit/sessions`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createSession(dto: CreateWorkoutSessionDto): Observable<WorkoutSession> {
    return this.http
      .post<WorkoutSession>(`${this.apiUrl}/fit/sessions`, dto)
      .pipe(catchError(this.handleError));
  }

  getSession(id: string): Observable<WorkoutSession> {
    return this.http
      .get<WorkoutSession>(`${this.apiUrl}/fit/sessions/${id}`)
      .pipe(catchError(this.handleError));
  }

  markAttendance(sessionId: string, dto: MarkAttendanceDto): Observable<WorkoutSessionAttendee> {
    return this.http
      .post<WorkoutSessionAttendee>(
        `${this.apiUrl}/fit/sessions/${sessionId}/attendance`,
        dto,
      )
      .pipe(catchError(this.handleError));
  }

  listAttendees(sessionId: string): Observable<WorkoutSessionAttendee[]> {
    return this.http
      .get<WorkoutSessionAttendee[]>(
        `${this.apiUrl}/fit/sessions/${sessionId}/attendees`,
      )
      .pipe(catchError(this.handleError));
  }

  listExercises(): Observable<Exercise[]> {
    return this.http
      .get<Exercise[]>(`${this.apiUrl}/fit/exercises`)
      .pipe(catchError(this.handleError));
  }

  createExercise(dto: CreateExerciseDto): Observable<Exercise> {
    return this.http
      .post<Exercise>(`${this.apiUrl}/fit/exercises`, dto)
      .pipe(catchError(this.handleError));
  }

  listInstructions(exerciseId: string): Observable<ExerciseInstruction[]> {
    return this.http
      .get<ExerciseInstruction[]>(
        `${this.apiUrl}/fit/exercises/${exerciseId}/instructions`,
      )
      .pipe(catchError(this.handleError));
  }

  createInstruction(
    exerciseId: string,
    dto: CreateExerciseInstructionDto,
  ): Observable<ExerciseInstruction> {
    return this.http
      .post<ExerciseInstruction>(
        `${this.apiUrl}/fit/exercises/${exerciseId}/instructions`,
        dto,
      )
      .pipe(catchError(this.handleError));
  }

  // ---- Cafe ----
  listTables(params?: {
    locationId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<CafeTable>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<CafeTable>>(`${this.apiUrl}/cafe/tables`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createTable(dto: CreateCafeTableDto): Observable<CafeTable> {
    return this.http
      .post<CafeTable>(`${this.apiUrl}/cafe/tables`, dto)
      .pipe(catchError(this.handleError));
  }

  getTable(id: string): Observable<CafeTable> {
    return this.http
      .get<CafeTable>(`${this.apiUrl}/cafe/tables/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateTable(id: string, dto: Partial<CreateCafeTableDto>): Observable<CafeTable> {
    return this.http
      .put<CafeTable>(`${this.apiUrl}/cafe/tables/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listMenuCategories(params?: {
    locationId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<MenuCategory>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<MenuCategory>>(`${this.apiUrl}/cafe/categories`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createMenuCategory(dto: CreateMenuCategoryDto): Observable<MenuCategory> {
    return this.http
      .post<MenuCategory>(`${this.apiUrl}/cafe/categories`, dto)
      .pipe(catchError(this.handleError));
  }

  getMenuCategory(id: string): Observable<MenuCategory> {
    return this.http
      .get<MenuCategory>(`${this.apiUrl}/cafe/categories/${id}`)
      .pipe(catchError(this.handleError));
  }

  listItems(params?: {
    locationId?: string;
    categoryId?: string;
    isAvailable?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<MenuItem>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.categoryId) httpParams = httpParams.set('categoryId', params.categoryId);
    if (params?.isAvailable !== undefined) httpParams = httpParams.set('isAvailable', String(params.isAvailable));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<MenuItem>>(`${this.apiUrl}/cafe/items`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createItem(dto: CreateMenuItemDto): Observable<MenuItem> {
    return this.http
      .post<MenuItem>(`${this.apiUrl}/cafe/items`, dto)
      .pipe(catchError(this.handleError));
  }

  getItem(id: string): Observable<MenuItem> {
    return this.http
      .get<MenuItem>(`${this.apiUrl}/cafe/items/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateItem(id: string, dto: Partial<CreateMenuItemDto>): Observable<MenuItem> {
    return this.http
      .put<MenuItem>(`${this.apiUrl}/cafe/items/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listOrders(params?: {
    locationId?: string;
    tableId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<CafeOrder>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.tableId) httpParams = httpParams.set('tableId', params.tableId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<CafeOrder>>(`${this.apiUrl}/cafe/orders`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createOrder(dto: CreateCafeOrderDto): Observable<CafeOrder> {
    return this.http
      .post<CafeOrder>(`${this.apiUrl}/cafe/orders`, dto)
      .pipe(catchError(this.handleError));
  }

  getOrder(id: string): Observable<CafeOrder> {
    return this.http
      .get<CafeOrder>(`${this.apiUrl}/cafe/orders/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateOrder(id: string, dto: { status?: string; paymentStatus?: string }): Observable<CafeOrder> {
    return this.http
      .put<CafeOrder>(`${this.apiUrl}/cafe/orders/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  addOrderItem(orderId: string, dto: AddOrderItemDto): Observable<CafeOrderItem> {
    return this.http
      .post<CafeOrderItem>(`${this.apiUrl}/cafe/orders/${orderId}/items`, dto)
      .pipe(catchError(this.handleError));
  }

  updateOrderItem(orderId: string, itemId: string, dto: { quantity?: number; status?: string }): Observable<CafeOrderItem> {
    return this.http
      .put<CafeOrderItem>(`${this.apiUrl}/cafe/orders/${orderId}/items/${itemId}`, dto)
      .pipe(catchError(this.handleError));
  }

  removeOrderItem(orderId: string, itemId: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/cafe/orders/${orderId}/items/${itemId}`)
      .pipe(catchError(this.handleError));
  }

  // ---- Farm ----
  listZones(params?: {
    locationId?: string;
    category?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<FarmZone>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<FarmZone>>(`${this.apiUrl}/farm/zones`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createZone(dto: CreateFarmZoneDto): Observable<FarmZone> {
    return this.http
      .post<FarmZone>(`${this.apiUrl}/farm/zones`, dto)
      .pipe(catchError(this.handleError));
  }

  getZone(id: string): Observable<FarmZone> {
    return this.http
      .get<FarmZone>(`${this.apiUrl}/farm/zones/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateZone(id: string, dto: Partial<CreateFarmZoneDto>): Observable<FarmZone> {
    return this.http
      .put<FarmZone>(`${this.apiUrl}/farm/zones/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listExperiences(params?: {
    locationId?: string;
    zoneId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<FarmExperience>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.zoneId) httpParams = httpParams.set('zoneId', params.zoneId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<FarmExperience>>(`${this.apiUrl}/farm/experiences`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createExperience(dto: CreateFarmExperienceDto): Observable<FarmExperience> {
    return this.http
      .post<FarmExperience>(`${this.apiUrl}/farm/experiences`, dto)
      .pipe(catchError(this.handleError));
  }

  getExperience(id: string): Observable<FarmExperience> {
    return this.http
      .get<FarmExperience>(`${this.apiUrl}/farm/experiences/${id}`)
      .pipe(catchError(this.handleError));
  }

  listTrainingPrograms(params?: {
    locationId?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<TrainingProgram>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<TrainingProgram>>(`${this.apiUrl}/farm/programs`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createTrainingProgram(dto: CreateTrainingProgramDto): Observable<TrainingProgram> {
    return this.http
      .post<TrainingProgram>(`${this.apiUrl}/farm/programs`, dto)
      .pipe(catchError(this.handleError));
  }

  getTrainingProgram(id: string): Observable<TrainingProgram> {
    return this.http
      .get<TrainingProgram>(`${this.apiUrl}/farm/programs/${id}`)
      .pipe(catchError(this.handleError));
  }

  listVisits(params?: {
    locationId?: string;
    zoneId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<FarmVisit>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.zoneId) httpParams = httpParams.set('zoneId', params.zoneId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<FarmVisit>>(`${this.apiUrl}/farm/visits`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createVisit(dto: CreateFarmVisitDto): Observable<FarmVisit> {
    return this.http
      .post<FarmVisit>(`${this.apiUrl}/farm/visits`, dto)
      .pipe(catchError(this.handleError));
  }

  getVisit(id: string): Observable<FarmVisit> {
    return this.http
      .get<FarmVisit>(`${this.apiUrl}/farm/visits/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateVisit(id: string, dto: UpdateFarmVisitDto): Observable<FarmVisit> {
    return this.http
      .put<FarmVisit>(`${this.apiUrl}/farm/visits/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listTrainingSessions(params?: {
    locationId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<FarmTrainingSession>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<FarmTrainingSession>>(`${this.apiUrl}/farm/training-sessions`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createTrainingSession(dto: CreateFarmTrainingSessionDto): Observable<FarmTrainingSession> {
    return this.http
      .post<FarmTrainingSession>(`${this.apiUrl}/farm/training-sessions`, dto)
      .pipe(catchError(this.handleError));
  }

  getTrainingSession(id: string): Observable<FarmTrainingSession> {
    return this.http
      .get<FarmTrainingSession>(`${this.apiUrl}/farm/training-sessions/${id}`)
      .pipe(catchError(this.handleError));
  }

  markTrainingAttendance(
    sessionId: string,
    dto: MarkFarmTrainingAttendanceDto,
  ): Observable<FarmTrainingAttendee> {
    return this.http
      .post<FarmTrainingAttendee>(
        `${this.apiUrl}/farm/training-sessions/${sessionId}/attendance`,
        dto,
      )
      .pipe(catchError(this.handleError));
  }

  listTrainingAttendees(sessionId: string): Observable<FarmTrainingAttendee[]> {
    return this.http
      .get<FarmTrainingAttendee[]>(
        `${this.apiUrl}/farm/training-sessions/${sessionId}/attendees`,
      )
      .pipe(catchError(this.handleError));
  }

  // ---- Shop ----
  listProductCategories(params?: {
    locationId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<ProductCategory>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<ProductCategory>>(`${this.apiUrl}/shop/categories`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createCategory(dto: CreateProductCategoryDto): Observable<ProductCategory> {
    return this.http
      .post<ProductCategory>(`${this.apiUrl}/shop/categories`, dto)
      .pipe(catchError(this.handleError));
  }

  getProductCategory(id: string): Observable<ProductCategory> {
    return this.http
      .get<ProductCategory>(`${this.apiUrl}/shop/categories/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateCategory(id: string, dto: Partial<CreateProductCategoryDto>): Observable<ProductCategory> {
    return this.http
      .put<ProductCategory>(`${this.apiUrl}/shop/categories/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listCatalogue(params?: {
    locationId?: string;
    categoryId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<PublicProduct>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.categoryId) httpParams = httpParams.set('categoryId', params.categoryId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<PublicProduct>>(`${this.apiUrl}/shop/catalogue`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  listCoaches(params?: {
    locationId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<PublicTrainer>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<PublicTrainer>>(`${this.apiUrl}/fit/coaches`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  listProducts(params?: {
    locationId?: string;
    categoryId?: string;
    isActive?: boolean;
    isAvailable?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<Product>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.categoryId) httpParams = httpParams.set('categoryId', params.categoryId);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.isAvailable !== undefined) httpParams = httpParams.set('isAvailable', String(params.isAvailable));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Product>>(`${this.apiUrl}/shop/products`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createProduct(dto: CreateProductDto): Observable<Product> {
    return this.http
      .post<Product>(`${this.apiUrl}/shop/products`, dto)
      .pipe(catchError(this.handleError));
  }

  getProduct(id: string): Observable<Product> {
    return this.http
      .get<Product>(`${this.apiUrl}/shop/products/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateProduct(id: string, dto: Partial<CreateProductDto>): Observable<Product> {
    return this.http
      .put<Product>(`${this.apiUrl}/shop/products/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listInventory(params?: {
    locationId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<Inventory>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Inventory>>(`${this.apiUrl}/shop/inventory`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createInventory(dto: CreateInventoryDto): Observable<Inventory> {
    return this.http
      .post<Inventory>(`${this.apiUrl}/shop/inventory`, dto)
      .pipe(catchError(this.handleError));
  }

  getInventory(id: string): Observable<Inventory> {
    return this.http
      .get<Inventory>(`${this.apiUrl}/shop/inventory/${id}`)
      .pipe(catchError(this.handleError));
  }

  listStockMovements(params?: {
    locationId?: string;
    type?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<StockMovement>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.type) httpParams = httpParams.set('type', params.type);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<StockMovement>>(`${this.apiUrl}/shop/stock-movements`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createStockMovement(dto: CreateStockMovementDto): Observable<StockMovement> {
    return this.http
      .post<StockMovement>(`${this.apiUrl}/shop/stock-movements`, dto)
      .pipe(catchError(this.handleError));
  }

  listSuppliers(params?: {
    locationId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<Supplier>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Supplier>>(`${this.apiUrl}/shop/suppliers`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createSupplier(dto: CreateSupplierDto): Observable<Supplier> {
    return this.http
      .post<Supplier>(`${this.apiUrl}/shop/suppliers`, dto)
      .pipe(catchError(this.handleError));
  }

  getSupplier(id: string): Observable<Supplier> {
    return this.http
      .get<Supplier>(`${this.apiUrl}/shop/suppliers/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateSupplier(id: string, dto: Partial<CreateSupplierDto>): Observable<Supplier> {
    return this.http
      .put<Supplier>(`${this.apiUrl}/shop/suppliers/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  listPurchaseOrders(params?: {
    locationId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<PurchaseOrder>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<PurchaseOrder>>(`${this.apiUrl}/shop/purchase-orders`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createPurchaseOrder(dto: CreatePurchaseOrderDto): Observable<PurchaseOrder> {
    return this.http
      .post<PurchaseOrder>(`${this.apiUrl}/shop/purchase-orders`, dto)
      .pipe(catchError(this.handleError));
  }

  getPurchaseOrder(id: string): Observable<PurchaseOrder> {
    return this.http
      .get<PurchaseOrder>(`${this.apiUrl}/shop/purchase-orders/${id}`)
      .pipe(catchError(this.handleError));
  }

  addPurchaseOrderItem(poId: string, dto: CreatePurchaseOrderItemDto): Observable<PurchaseOrderItem> {
    return this.http
      .post<PurchaseOrderItem>(`${this.apiUrl}/shop/purchase-orders/${poId}/items`, dto)
      .pipe(catchError(this.handleError));
  }

  listSalesOrders(params?: {
    locationId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<SalesOrder>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<SalesOrder>>(`${this.apiUrl}/shop/sales-orders`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createSalesOrder(dto: CreateSalesOrderDto): Observable<SalesOrder> {
    return this.http
      .post<SalesOrder>(`${this.apiUrl}/shop/sales-orders`, dto)
      .pipe(catchError(this.handleError));
  }

  getSalesOrder(id: string): Observable<SalesOrder> {
    return this.http
      .get<SalesOrder>(`${this.apiUrl}/shop/sales-orders/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateSalesOrder(id: string, dto: UpdateSalesOrderDto): Observable<SalesOrder> {
    return this.http
      .put<SalesOrder>(`${this.apiUrl}/shop/sales-orders/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  addSalesOrderItem(orderId: string, dto: CreateSalesOrderItemDto): Observable<SalesOrderItem> {
    return this.http
      .post<SalesOrderItem>(`${this.apiUrl}/shop/sales-orders/${orderId}/items`, dto)
      .pipe(catchError(this.handleError));
  }

  listProductReturns(params?: {
    locationId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<ProductReturn>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<ProductReturn>>(`${this.apiUrl}/shop/returns`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createProductReturn(dto: CreateProductReturnDto): Observable<ProductReturn> {
    return this.http
      .post<ProductReturn>(`${this.apiUrl}/shop/returns`, dto)
      .pipe(catchError(this.handleError));
  }

  getProductReturn(id: string): Observable<ProductReturn> {
    return this.http
      .get<ProductReturn>(`${this.apiUrl}/shop/returns/${id}`)
      .pipe(catchError(this.handleError));
  }

  addProductReturnItem(returnId: string, dto: CreateProductReturnItemDto): Observable<ProductReturnItem> {
    return this.http
      .post<ProductReturnItem>(`${this.apiUrl}/shop/returns/${returnId}/items`, dto)
      .pipe(catchError(this.handleError));
  }

  // ---- Staff ----
  listStaffAssignments(params?: {
    locationId?: string;
    userId?: string;
    role?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<StaffAssignment>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.userId) httpParams = httpParams.set('userId', params.userId);
    if (params?.role) httpParams = httpParams.set('role', params.role);
    if (params?.isActive !== undefined) httpParams = httpParams.set('isActive', String(params.isActive));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<StaffAssignment>>(`${this.apiUrl}/staff/assignments`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createStaffAssignment(dto: CreateStaffAssignmentDto): Observable<StaffAssignment> {
    return this.http
      .post<StaffAssignment>(`${this.apiUrl}/staff/assignments`, dto)
      .pipe(catchError(this.handleError));
  }

  getStaffAssignment(id: string): Observable<StaffAssignment> {
    return this.http
      .get<StaffAssignment>(`${this.apiUrl}/staff/assignments/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateStaffAssignment(id: string, dto: Partial<CreateStaffAssignmentDto>): Observable<StaffAssignment> {
    return this.http
      .put<StaffAssignment>(`${this.apiUrl}/staff/assignments/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  deleteStaffAssignment(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/staff/assignments/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ---- Incidents ----
  listIncidents(params?: {
    locationId?: string;
    facilityId?: string;
    status?: string;
    severity?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<Incident>> {
    let httpParams = new HttpParams();
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.facilityId) httpParams = httpParams.set('facilityId', params.facilityId);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.severity) httpParams = httpParams.set('severity', params.severity);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Incident>>(`${this.apiUrl}/staff/incidents`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createIncident(dto: CreateIncidentDto): Observable<Incident> {
    return this.http
      .post<Incident>(`${this.apiUrl}/staff/incidents`, dto)
      .pipe(catchError(this.handleError));
  }

  getIncident(id: string): Observable<Incident> {
    return this.http
      .get<Incident>(`${this.apiUrl}/staff/incidents/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateIncident(id: string, dto: Partial<CreateIncidentDto>): Observable<Incident> {
    return this.http
      .put<Incident>(`${this.apiUrl}/staff/incidents/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  resolveIncident(id: string, dto: ResolveIncidentDto): Observable<Incident> {
    return this.http
      .post<Incident>(`${this.apiUrl}/staff/incidents/${id}/resolve`, dto)
      .pipe(catchError(this.handleError));
  }

  deleteIncident(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/staff/incidents/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ---- Notifications ----
  listNotifications(params?: {
    userId?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<Notification>> {
    let httpParams = new HttpParams();
    if (params?.userId) httpParams = httpParams.set('userId', params.userId);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<Notification>>(`${this.apiUrl}/notifications`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createNotification(dto: CreateNotificationDto): Observable<Notification> {
    return this.http
      .post<Notification>(`${this.apiUrl}/notifications`, dto)
      .pipe(catchError(this.handleError));
  }

  markNotificationSent(id: string): Observable<Notification> {
    return this.http
      .post<Notification>(`${this.apiUrl}/notifications/${id}/sent`, {})
      .pipe(catchError(this.handleError));
  }

  // ---- Notification Preferences ----
  getNotificationPreference(userId: string): Observable<NotificationPreference> {
    return this.http
      .get<NotificationPreference>(`${this.apiUrl}/notifications/preferences/${userId}`)
      .pipe(catchError(this.handleError));
  }

  updateNotificationPreference(
    userId: string,
    dto: Partial<CreateNotificationPreferenceDto>,
  ): Observable<NotificationPreference> {
    return this.http
      .put<NotificationPreference>(
        `${this.apiUrl}/notifications/preferences/${userId}`,
        dto,
      )
      .pipe(catchError(this.handleError));
  }

  // ---- Notification Deliveries ----
  listNotificationDeliveries(params?: {
    notificationId?: string;
    channel?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<NotificationDelivery>> {
    let httpParams = new HttpParams();
    if (params?.notificationId)
      httpParams = httpParams.set('notificationId', params.notificationId);
    if (params?.channel) httpParams = httpParams.set('channel', params.channel);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<NotificationDelivery>>(
        `${this.apiUrl}/notifications/deliveries`,
        { params: httpParams },
      )
      .pipe(catchError(this.handleError));
  }

  createNotificationDelivery(
    dto: CreateNotificationDeliveryDto,
  ): Observable<NotificationDelivery> {
    return this.http
      .post<NotificationDelivery>(`${this.apiUrl}/notifications/deliveries`, dto)
      .pipe(catchError(this.handleError));
  }

  markDeliverySent(id: string, providerRef?: string): Observable<NotificationDelivery> {
    let httpParams = new HttpParams();
    if (providerRef) httpParams = httpParams.set('providerRef', providerRef);
    return this.http
      .post<NotificationDelivery>(
        `${this.apiUrl}/notifications/deliveries/${id}/sent`,
        {},
        { params: httpParams },
      )
      .pipe(catchError(this.handleError));
  }

  markDeliveryFailed(id: string, errorMessage?: string): Observable<NotificationDelivery> {
    let httpParams = new HttpParams();
    if (errorMessage) httpParams = httpParams.set('errorMessage', errorMessage);
    return this.http
      .post<NotificationDelivery>(
        `${this.apiUrl}/notifications/deliveries/${id}/failed`,
        {},
        { params: httpParams },
      )
      .pipe(catchError(this.handleError));
  }

  // ---- Outbox Events ----
  createOutboxEvent(dto: CreateOutboxEventDto): Observable<OutboxEvent> {
    return this.http
      .post<OutboxEvent>(`${this.apiUrl}/notifications/outbox`, dto)
      .pipe(catchError(this.handleError));
  }

  listOutboxEvents(params?: {
    aggregateType?: string;
    aggregateId?: string;
    eventType?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<Paged<OutboxEvent>> {
    let httpParams = new HttpParams();
    if (params?.aggregateType)
      httpParams = httpParams.set('aggregateType', params.aggregateType);
    if (params?.aggregateId)
      httpParams = httpParams.set('aggregateId', params.aggregateId);
    if (params?.eventType) httpParams = httpParams.set('eventType', params.eventType);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<OutboxEvent>>(`${this.apiUrl}/notifications/outbox`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  markOutboxPublished(id: string): Observable<OutboxEvent> {
    return this.http
      .post<OutboxEvent>(
        `${this.apiUrl}/notifications/outbox/${id}/published`,
        {},
      )
      .pipe(catchError(this.handleError));
  }

  markOutboxFailed(id: string, errorMessage?: string): Observable<OutboxEvent> {
    let httpParams = new HttpParams();
    if (errorMessage) httpParams = httpParams.set('errorMessage', errorMessage);
    return this.http
      .post<OutboxEvent>(
        `${this.apiUrl}/notifications/outbox/${id}/failed`,
        {},
        { params: httpParams },
      )
      .pipe(catchError(this.handleError));
  }

  // ---- Analytics ----
  bookingAnalytics(params?: AnalyticsQueryDto): Observable<BookingAnalyticsResponse> {
    let httpParams = new HttpParams();
    if (params?.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params?.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    if (params?.businessArea)
      httpParams = httpParams.set('businessArea', params.businessArea);
    if (params?.facilityId) httpParams = httpParams.set('facilityId', params.facilityId);
    if (params?.bookingType) httpParams = httpParams.set('bookingType', params.bookingType);
    if (params?.bookingStatus)
      httpParams = httpParams.set('bookingStatus', params.bookingStatus);
    if (params?.paymentStatus)
      httpParams = httpParams.set('paymentStatus', params.paymentStatus);
    if (params?.staffId) httpParams = httpParams.set('staffId', params.staffId);
    return this.http
      .get<BookingAnalyticsResponse>(`${this.apiUrl}/analytics/bookings`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  capacityAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    locationId?: string;
  }): Observable<CapacityAnalyticsResponse> {
    let httpParams = new HttpParams();
    if (params?.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params?.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    return this.http
      .get<CapacityAnalyticsResponse>(`${this.apiUrl}/analytics/capacity`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  revenueAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    locationId?: string;
  }): Observable<RevenueAnalyticsResponse> {
    let httpParams = new HttpParams();
    if (params?.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params?.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    return this.http
      .get<RevenueAnalyticsResponse>(`${this.apiUrl}/analytics/revenue`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  memberAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    locationId?: string;
  }): Observable<MemberAnalyticsResponse> {
    let httpParams = new HttpParams();
    if (params?.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params?.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    return this.http
      .get<MemberAnalyticsResponse>(`${this.apiUrl}/analytics/members`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  cafeAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    locationId?: string;
  }): Observable<CafeAnalyticsResponse> {
    let httpParams = new HttpParams();
    if (params?.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params?.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    return this.http
      .get<CafeAnalyticsResponse>(`${this.apiUrl}/analytics/cafe`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  farmAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    locationId?: string;
  }): Observable<FarmAnalyticsResponse> {
    let httpParams = new HttpParams();
    if (params?.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params?.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    return this.http
      .get<FarmAnalyticsResponse>(`${this.apiUrl}/analytics/farm`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }

  // ---- Health ----
  health(): Observable<any> {
    return this.http
      .get<any>(`${this.apiUrl}/health`)
      .pipe(catchError(this.handleError));
  }

  // ---- Admin ----
  listSystemSettings(params?: {
    category?: string;
    isPublic?: boolean;
    page?: number;
    limit?: number;
  }): Observable<Paged<any>> {
    let httpParams = new HttpParams();
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.isPublic !== undefined) httpParams = httpParams.set('isPublic', String(params.isPublic));
    if (params?.page) httpParams = httpParams.set('page', String(params.page));
    if (params?.limit) httpParams = httpParams.set('limit', String(params.limit));
    return this.http
      .get<Paged<any>>(`${this.apiUrl}/admin/settings`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  createSystemSetting(dto: any): Observable<any> {
    return this.http
      .post<any>(`${this.apiUrl}/admin/settings`, dto)
      .pipe(catchError(this.handleError));
  }

  getSystemSetting(id: string): Observable<any> {
    return this.http
      .get<any>(`${this.apiUrl}/admin/settings/${id}`)
      .pipe(catchError(this.handleError));
  }

  updateSystemSetting(id: string, dto: any): Observable<any> {
    return this.http
      .put<any>(`${this.apiUrl}/admin/settings/${id}`, dto)
      .pipe(catchError(this.handleError));
  }

  deleteSystemSetting(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/admin/settings/${id}`)
      .pipe(catchError(this.handleError));
  }

  listBackgroundJobs(): Observable<any[]> {
    return this.http
      .get<any[]>(`${this.apiUrl}/admin/jobs`)
      .pipe(catchError(this.handleError));
  }

  shopAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    locationId?: string;
  }): Observable<ShopAnalyticsResponse> {
    let httpParams = new HttpParams();
    if (params?.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params?.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params?.locationId) httpParams = httpParams.set('locationId', params.locationId);
    return this.http
      .get<ShopAnalyticsResponse>(`${this.apiUrl}/analytics/shop`, {
        params: httpParams,
      })
      .pipe(catchError(this.handleError));
  }
}
