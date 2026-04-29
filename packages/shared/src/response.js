'use strict'; // Enable strict mode (safer JavaScript)


// ==========================================================
// SUCCESS RESPONSE (200 OK)
// Used when API call is successful
// ==========================================================
const success = (res, data, message = 'OK') =>
  res.status(200).json({
    success: true, // Indicates success
    data,          // Response data
    message        // Optional message (default: OK)
  });


// ==========================================================
// CREATED RESPONSE (201 Created)
// Used when new resource is created (POST)
// ==========================================================
const created = (res, data, message = 'Created') =>
  res.status(201).json({
    success: true, // Indicates success
    data,          // Created resource data
    message        // Default message: Created
  });


// ==========================================================
// NO CONTENT RESPONSE (204 No Content)
// Used when no data needs to be returned (e.g. delete)
// ==========================================================
const noContent = (res) =>
  res.status(204).send(); // No response body


// ==========================================================
// ERROR RESPONSE
// Used to send error details to client
// ==========================================================
const error = (
  res,
  message,
  statusCode = 500,
  code = 'INTERNAL_ERROR',
  details = null
) =>
  res.status(statusCode).json({
    success: false, // Indicates failure
    error: {
      code,         // Custom error code
      message,      // Error message

      // Include details only if provided
      ...(details && { details })
    }
  });


// ==========================================================
// PAGINATED RESPONSE
// Used when returning list data with pagination
// ==========================================================
const paginated = (res, data, { page, limit, total }) =>
  res.status(200).json({
    success: true, // Indicates success
    data,          // List of records

    // Pagination info
    pagination: {
      page,        // Current page number
      limit,       // Records per page
      total,       // Total records
      totalPages: Math.ceil(total / limit) // Calculate total pages
    }
  });


// ==========================================================
// EXPORT ALL RESPONSE HELPERS
// ==========================================================
module.exports = {
  success,     // 200 response
  created,     // 201 response
  noContent,   // 204 response
  error,       // error response
  paginated    // paginated response
};