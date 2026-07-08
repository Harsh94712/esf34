// ─── Custom Application Errors ────────────────────────────────────────────────
// All errors extend AppError so the global error handler can distinguish
// operational errors (expected, safe to expose) from programmer errors (bugs).

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code: string;

  constructor(message: string, statusCode: number, code: string, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.code = code;
    // Restores the prototype chain after extending a built-in
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─── 400 Bad Request ──────────────────────────────────────────────────────────
export class ValidationError extends AppError {
  public readonly details?: unknown;

  constructor(message = 'Validation failed', details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

// ─── 401 Unauthorized ─────────────────────────────────────────────────────────
export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

// ─── 403 Forbidden ────────────────────────────────────────────────────────────
export class ForbiddenError extends AppError {
  constructor(message = 'You do not have permission to perform this action') {
    super(message, 403, 'FORBIDDEN');
  }
}

// ─── 404 Not Found ────────────────────────────────────────────────────────────
export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

// ─── 409 Conflict ─────────────────────────────────────────────────────────────
export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

// ─── 422 Unprocessable Entity ─────────────────────────────────────────────────
export class UnprocessableError extends AppError {
  constructor(message = 'Unprocessable request') {
    super(message, 422, 'UNPROCESSABLE');
  }
}

// ─── 429 Too Many Requests ────────────────────────────────────────────────────
export class RateLimitError extends AppError {
  constructor(message = 'Too many requests. Please try again later.') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

// ─── 500 Internal Server Error ────────────────────────────────────────────────
export class InternalError extends AppError {
  constructor(message = 'An unexpected error occurred') {
    // isOperational = false — these are programmer errors, not safe to expose details
    super(message, 500, 'INTERNAL_ERROR', false);
  }
}
