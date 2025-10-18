/**
 * Centralized error handling utility
 */

/**
 * HTTP error codes and their user-friendly messages
 */
const ERROR_MESSAGES = {
  400: 'Invalid request. Please check your input.',
  401: 'Authentication failed. Please log in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  409: 'This resource already exists.',
  422: 'Invalid data provided. Please check your input.',
  429: 'Too many requests. Please try again later.',
  500: 'Server error. Please try again later.',
  502: 'Service temporarily unavailable.',
  503: 'Service temporarily unavailable.',
};

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(message, statusCode, originalError = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.originalError = originalError;
  }
}

/**
 * Parse error response from API
 * @param {Response} response - Fetch response object
 * @returns {Promise<ApiError>}
 */
export const parseApiError = async (response) => {
  let errorMessage = ERROR_MESSAGES[response.status] || 'An unexpected error occurred';
  
  try {
    const data = await response.json();
    // Check for various error message formats
    errorMessage = data.message || data.error || data.detail || errorMessage;
  } catch {
    // If response is not JSON, use default message
  }

  return new ApiError(errorMessage, response.status);
};

/**
 * Handle network errors
 * @param {Error} error - Error object
 * @returns {ApiError}
 */
export const handleNetworkError = (error) => {
  if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
    return new ApiError(
      'Network error. Please check your internet connection.',
      0,
      error
    );
  }
  
  if (error.name === 'AbortError') {
    return new ApiError('Request was cancelled.', 0, error);
  }

  return new ApiError(
    error.message || 'An unexpected error occurred',
    0,
    error
  );
};

/**
 * Format error for user display
 * @param {Error|ApiError} error - Error object
 * @returns {Object} Formatted error object
 */
export const formatErrorForDisplay = (error) => {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      statusCode: error.statusCode,
      isNetworkError: error.statusCode === 0,
      isAuthError: error.statusCode === 401,
    };
  }

  return {
    message: error.message || 'An unexpected error occurred',
    statusCode: null,
    isNetworkError: false,
    isAuthError: false,
  };
};

/**
 * Log error for debugging (in development)
 * @param {Error} error - Error to log
 * @param {string} context - Context where error occurred
 */
export const logError = (error, context) => {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[${context}]`, error);
    if (error.originalError) {
      console.error('Original error:', error.originalError);
    }
  }
};

/**
 * Check if error requires re-authentication
 * @param {ApiError} error - Error to check
 * @returns {boolean}
 */
export const isAuthenticationError = (error) => {
  return error instanceof ApiError && error.statusCode === 401;
};

/**
 * Retry mechanism for failed requests
 * @param {Function} fn - Async function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} delay - Delay between retries in ms
 * @returns {Promise}
 */
export const retryRequest = async (fn, maxRetries = 3, delay = 1000) => {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Don't retry on client errors (4xx)
      if (error instanceof ApiError && error.statusCode >= 400 && error.statusCode < 500) {
        throw error;
      }
      
      // Wait before retrying
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }
  
  throw lastError;
};