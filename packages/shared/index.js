'use strict'; // Enable strict mode (safer JavaScript execution)


// ==========================================================
// CENTRAL EXPORT FILE (SHARED MODULE)
// This file combines and exports all common utilities
// ==========================================================

module.exports = {

  // ========================================================
  // ERROR CLASSES (Spread Import)
  // Imports all error classes and exposes them directly
  // Example: AppError, ValidationError, UnauthorizedError
  // ========================================================
  ...require('./src/errors'),


  // ========================================================
  // RESPONSE HELPERS
  // Standard API response methods (success, error, pagination)
  // Usage: response.success(res, data)
  // ========================================================
  response: require('./src/response'),


  // ========================================================
  // LOGGER FACTORY
  // Creates logger instance for a service
  // Usage: const logger = createLogger('auth-service')
  // ========================================================
  createLogger: require('./src/logger'),


  // ========================================================
  // MIDDLEWARES
  // Includes:
  // - requestId
  // - authentication
  // - role-based access
  // - error handler
  // - request logger
  // ========================================================
  middleware: require('./src/middleware'),


  // ========================================================
  // RABBITMQ MODULE
  // Handles:
  // - connect
  // - publish events
  // - consume events
  // ========================================================
  rabbitmq: require('./src/rabbitmq'),


  // ========================================================
  // EVENT CONSTANTS
  // Centralized event names (user.registered, trade.buy, etc.)
  // ========================================================
  events: require('./src/events'),


  // ========================================================
  // DATABASE MODULE
  // SQL connection and query helpers
  // (points to config/sql file)
  // ========================================================
  db: require('../../config/sql'),

  // ========================================================
  // MSSQL TYPES
  // SQL Server data types for input parameters
  // ========================================================
  sql: require('mssql'),
};

// SQL Server data types for input parameters
  // ========