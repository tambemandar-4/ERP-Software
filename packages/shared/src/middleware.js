'use strict'; // Enable strict mode (safer JavaScript)


// ==========================================================
// IMPORT REQUIRED MODULES
// ==========================================================

const jwt = require('jsonwebtoken'); // JWT token verification
const { v4: uuidv4 } = require('uuid'); // Generate unique request IDs

// Import custom error classes
const { UnauthorizedError, ForbiddenError } = require('./errors');


// ==========================================================
// REQUEST ID MIDDLEWARE
// Adds a unique requestId to each incoming request
// ==========================================================
function requestId(req, res, next) {

  // Use existing requestId from header OR generate new UUID
  req.requestId = req.headers['x-request-id'] || uuidv4();

  // Send requestId back in response header (for tracking)
  res.setHeader('x-request-id', req.requestId);

  next(); // Move to next middleware
}


// ==========================================================
// AUTHENTICATION MIDDLEWARE FACTORY (JWT)
// Verifies token and attaches user info to request
// ==========================================================
function makeAuthenticate(jwtSecret) {

  return function authenticate(req, res, next) {

    // Read Authorization header
    const header = req.headers.authorization;

    // Validate header format: "Bearer <token>"
    if (!header || !header.startsWith('Bearer '))
      return next(new UnauthorizedError('Missing or malformed Authorization header'));

    try {
      // Remove "Bearer " and verify token
      const payload = jwt.verify(header.slice(7), jwtSecret);

      // Attach user data to request object
      req.user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role
      };

      next(); // Token valid → continue

    } catch (err) {

      // Handle token errors (expired or invalid)
      next(
        new UnauthorizedError(
          err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token'
        )
      );
    }
  };
}


// ==========================================================
// ROLE-BASED AUTHORIZATION MIDDLEWARE
// Allows access only to specified roles
// ==========================================================
function requireRole(...roles) {

  // Flatten roles array (supports nested arrays)
  const allowed = roles.flat();

  return (req, res, next) => {

    // If user not authenticated
    if (!req.user) return next(new UnauthorizedError());

    // If user role is not allowed
    if (!allowed.includes(req.user.role))
      return next(
        new ForbiddenError(`Requires role: ${allowed.join(' | ')}`)
      );

    next(); // Role allowed → continue
  };
}


// ==========================================================
// GLOBAL ERROR HANDLER MIDDLEWARE
// Handles all errors in a centralized way
// ==========================================================
function makeErrorHandler(logger) {

  return function errorHandler(err, req, res, _next) {

    // Extract error details or set defaults
    const statusCode = err.statusCode || 500;
    const code       = err.code || 'INTERNAL_ERROR';

    // Hide internal errors from client (security)
    const message = err.isOperational ? err.message : 'Internal server error';

    // Metadata for logging
    const meta = {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode
    };

    // Log errors based on severity
    if (statusCode >= 500)
      logger.error(message, { ...meta, stack: err.stack });
    else
      logger.warn(message, meta);

    // Send JSON error response to client
    res.status(statusCode).json({
      success: false,
      error: {
        code,
        message,
        ...(err.details && { details: err.details }) // Include extra details if available
      }
    });
  };
}


// ==========================================================
// REQUEST LOGGER MIDDLEWARE
// Logs each request with execution time
// ==========================================================
function makeRequestLogger(logger) {

  return function requestLogger(req, res, next) {

    const start = Date.now(); // Capture start time

    // After response is sent
    res.on('finish', () => {

      logger.info(
        `${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`,
        {
          requestId: req.requestId,
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
        }
      );
    });

    next(); // Continue request
  };
}


// ==========================================================
// EXPORT ALL MIDDLEWARE FUNCTIONS
// ==========================================================
module.exports = {

  requestId, // Request tracking

  makeAuthenticate, // JWT authentication

  requireRole, // Role-based authorization

  makeErrorHandler, // Global error handler

  requestLogger: makeRequestLogger, // Request logger (alias)

  errorHandler: makeErrorHandler // Error handler alias
};