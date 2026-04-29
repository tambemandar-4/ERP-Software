'use strict'; // Enable strict mode (safer JS execution)


// ==========================================================
// BASE ERROR CLASS (Parent)
// All custom errors will extend this class
// ==========================================================
class AppError extends Error {

  // Constructor to initialize error properties
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {

    super(message); // Call parent Error class with message

    this.name = this.constructor.name; // Set error class name (dynamic)

    this.statusCode = statusCode; // HTTP status code (e.g. 400, 404, 500)

    this.code = code; // Custom error code (used in API response)

    this.details = details; // Extra details (for debugging/logging)

    this.isOperational = true; // Marks this as expected (handled) error

    // Capture clean stack trace (helps in debugging)
    Error.captureStackTrace(this, this.constructor);
  }
}


// ==========================================================
// VALIDATION ERROR (400)
// Used when user sends invalid data
// ==========================================================
class ValidationError extends AppError {
  constructor(msg, d = null) {
    super(msg, 400, 'VALIDATION_ERROR', d);
  }
}


// ==========================================================
// UNAUTHORIZED ERROR (401)
// Used when user is not authenticated (no/invalid token)
// ==========================================================
class UnauthorizedError extends AppError {
  constructor(msg = 'Unauthorized') {
    super(msg, 401, 'UNAUTHORIZED');
  }
}


// ==========================================================
// FORBIDDEN ERROR (403)
// Used when user is authenticated but not allowed
// ==========================================================
class ForbiddenError extends AppError {
  constructor(msg = 'Forbidden') {
    super(msg, 403, 'FORBIDDEN');
  }
}


// ==========================================================
// NOT FOUND ERROR (404)
// Used when requested resource is not found
// ==========================================================
class NotFoundError extends AppError {
  constructor(msg = 'Not found') {
    super(msg, 404, 'NOT_FOUND');
  }
}


// ==========================================================
// CONFLICT ERROR (409)
// Used for duplicate or already existing data
// ==========================================================
class ConflictError extends AppError {
  constructor(msg = 'Conflict') {
    super(msg, 409, 'CONFLICT');
  }
}


// ==========================================================
// NOT IMPLEMENTED ERROR (501)
// Used when feature/API is not yet implemented
// ==========================================================
class NotImplementedError extends AppError {
  constructor(msg = 'Not implemented') {
    super(msg, 501, 'NOT_IMPLEMENTED');
  }
}


// ==========================================================
// EXPORT ALL ERROR CLASSES
// These can be used in controllers, services, DB layer
// ==========================================================
module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  NotImplementedError
};