/**
 * Standard API response structure
 */
class ApiResponse {
  /**
   * Success response
   * @param {*} data - Response data
   * @param {String} message - Success message
   * @param {Number} statusCode - HTTP status code
   */
  static success(data = null, message = 'Succès', statusCode = 200) {
    return {
      success: true,
      message,
      data,
      statusCode
    };
  }

  /**
   * Error response
   * @param {String} message - Error message
   * @param {Number} statusCode - HTTP status code
   * @param {Array} errors - Array of error details
   */
  static error(message = 'Erreur', statusCode = 500, errors = null) {
    const response = {
      success: false,
      message,
      statusCode
    };
    
    if (errors) {
      response.errors = errors;
    }
    
    return response;
  }

  /**
   * Paginated response
   * @param {Array} data - Response data array
   * @param {Number} page - Current page
   * @param {Number} limit - Items per page
   * @param {Number} total - Total items count
   * @param {String} message - Success message
   */
  static paginated(data, page, limit, total, message = 'Succès') {
    return {
      success: true,
      message,
      data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      statusCode: 200
    };
  }
}

module.exports = ApiResponse;
