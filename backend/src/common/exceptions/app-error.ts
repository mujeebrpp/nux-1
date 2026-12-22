export type ErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'SLOT_UNAVAILABLE'
  | 'RESOURCE_UNAVAILABLE'
  | 'RESOURCE_CAPACITY_EXCEEDED'
  | 'BOOKING_CONFLICT'
  | 'EXCLUSIVE_BOOKING_CONFLICT'
  | 'RESERVATION_HOLD_EXPIRED'
  | 'BOOKING_ALREADY_CONFIRMED'
  | 'IDEMPOTENCY_CONFLICT'
  | 'PAYMENT_VERIFICATION_FAILED'
  | 'LOCATION_ACCESS_DENIED'
  | 'INTERNAL_SERVER_ERROR'
  | 'HOLD_CONFIRMATION_CONFLICT'
  | 'PAYMENT_REQUIRED'
  | 'APPROVAL_REQUIRED';

export interface ErrorDetails {
  [key: string]: unknown;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly details: ErrorDetails;

  constructor(code: ErrorCode, message: string, statusCode = 500, details: ErrorDetails = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function notFound(message = 'Resource not found', details: ErrorDetails = {}): AppError {
  return new AppError('NOT_FOUND', message, 404, details);
}

export function forbidden(message = 'Forbidden', details: ErrorDetails = {}): AppError {
  return new AppError('FORBIDDEN', message, 403, details);
}

export function unauthorized(message = 'Unauthorized', details: ErrorDetails = {}): AppError {
  return new AppError('UNAUTHORIZED', message, 401, details);
}

export function validationError(message = 'Validation error', details: ErrorDetails = {}): AppError {
  return new AppError('VALIDATION_ERROR', message, 400, details);
}

export function conflict(message = 'Conflict', details: ErrorDetails = {}): AppError {
  return new AppError('BOOKING_CONFLICT', message, 409, details);
}

export function internalError(message = 'Internal server error', details: ErrorDetails = {}): AppError {
  return new AppError('INTERNAL_SERVER_ERROR', message, 500, details);
}
