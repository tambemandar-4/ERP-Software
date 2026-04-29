'use strict'; // Enable strict mode (safer JavaScript execution)


// ==========================================================
// IMPORT REQUIRED MODULES
// ==========================================================

const path = require('path'); // Handle file paths safely
const winston = require('winston'); // Logging library
const DailyRotateFile = require('winston-daily-rotate-file'); // Log file rotation


// Extract format helpers from winston
const { combine, timestamp, errors, json, colorize, printf } = winston.format;


// ==========================================================
// DEVELOPMENT LOG FORMAT (Readable + Colored)
// ==========================================================
const devFormat = combine(

  colorize(), // Add colors to log levels (info, error, etc.)

  timestamp({ format: 'HH:mm:ss' }), // Show time (e.g. 12:30:10)

  errors({ stack: true }), // Include error stack traces

  // Custom log format
  printf(({ level, message, timestamp: ts, service, requestId, ...meta }) => {

    // If requestId exists, include it in log
    const rid = requestId ? ` [${requestId}]` : '';

    // Include extra metadata if available
    const m = Object.keys(meta).length ? ' ' + JSON.stringify(meta) : '';

    // Final formatted log output
    return `${ts} [${service}]${rid} ${level}: ${message}${m}`;
  })
);


// ==========================================================
// PRODUCTION LOG FORMAT (JSON for monitoring tools)
// ==========================================================
const prodFormat = combine(

  // Full ISO timestamp (e.g. 2026-04-10T12:30:10.123Z)
  timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' }),

  errors({ stack: true }), // Include stack trace for errors

  json() // Output logs in JSON format
);


// ==========================================================
// MAIN LOGGER FACTORY FUNCTION
// Creates a logger instance for a given service
// ==========================================================
function createLogger(serviceName) {

  // Logs folder path (project root /logs)
  const logDir = path.join(process.cwd(), 'logs');

  // Check environment (development or production)
  const isDev = (process.env.NODE_ENV || 'development') === 'development';


  // Create and return logger instance
  return winston.createLogger({

    // Minimum log level (info, error, debug, etc.)
    level: process.env.LOG_LEVEL || 'info',

    // Default metadata added to every log
    defaultMeta: { service: serviceName },


    // ======================================================
    // TRANSPORTS (Where logs will be sent)
    // ======================================================
    transports: [

      // -----------------------------
      // 1. Console Logging
      // -----------------------------
      new winston.transports.Console({
        format: isDev ? devFormat : prodFormat // Dev → readable, Prod → JSON
      }),


      // -----------------------------
      // 2. Daily Log File (All Logs)
      // -----------------------------
      new DailyRotateFile({

        dirname: logDir, // Folder to store logs

        filename: `${serviceName}-%DATE%.log`, // File name pattern
        // Example: auth-service-2026-04-10.log

        datePattern: 'YYYY-MM-DD', // Create new file daily

        maxFiles: '14d', // Keep logs for 14 days

        maxSize: '50m', // Max file size before rotation

        zippedArchive: true, // Compress old logs

        format: prodFormat, // Store logs in JSON format
      }),


      // -----------------------------
      // 3. Error Log File (Only Errors)
      // -----------------------------
      new DailyRotateFile({

        dirname: logDir, // Folder

        filename: `${serviceName}-error-%DATE%.log`,
        // Example: auth-service-error-2026-04-10.log

        datePattern: 'YYYY-MM-DD', // Daily rotation

        level: 'error', // Only log "error" level

        maxFiles: '30d', // Keep error logs for 30 days

        format: prodFormat, // JSON format
      }),
    ],
  });
}


// ==========================================================
// EXPORT LOGGER FUNCTION
// ==========================================================
module.exports = createLogger;