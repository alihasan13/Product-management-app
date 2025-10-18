/**
 * Validation utility functions for form inputs
 */

export const validators = {
  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean}
   */
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate string is not empty
   * @param {string} value - Value to validate
   * @returns {boolean}
   */
  isNotEmpty: (value) => {
    return typeof value === 'string' && value.trim().length > 0;
  },

  /**
   * Validate minimum length
   * @param {string} value - Value to validate
   * @param {number} minLength - Minimum length required
   * @returns {boolean}
   */
  minLength: (value, minLength) => {
    return typeof value === 'string' && value.trim().length >= minLength;
  },

  /**
   * Validate maximum length
   * @param {string} value - Value to validate
   * @param {number} maxLength - Maximum length allowed
   * @returns {boolean}
   */
  maxLength: (value, maxLength) => {
    return typeof value === 'string' && value.trim().length <= maxLength;
  },

  /**
   * Validate number is positive
   * @param {number|string} value - Value to validate
   * @returns {boolean}
   */
  isPositiveNumber: (value) => {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  },

  /**
   * Validate URL format
   * @param {string} url - URL to validate
   * @returns {boolean}
   */
  isValidUrl: (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Validate price (positive number with max 2 decimal places)
   * @param {number|string} price - Price to validate
   * @returns {boolean}
   */
  isValidPrice: (price) => {
    const num = parseFloat(price);
    if (isNaN(num) || num <= 0) return false;
    
    // Check for max 2 decimal places
    const decimalPart = price.toString().split('.')[1];
    return !decimalPart || decimalPart.length <= 2;
  },
};

/**
 * Product form validation schema
 * @param {Object} formData - Form data to validate
 * @returns {Object} errors - Object containing validation errors
 */
export const validateProductForm = (formData) => {
  const errors = {};

  // Name validation
  if (!validators.isNotEmpty(formData.name)) {
    errors.name = 'Product name is required';
  } else if (!validators.minLength(formData.name, 3)) {
    errors.name = 'Product name must be at least 3 characters';
  } else if (!validators.maxLength(formData.name, 100)) {
    errors.name = 'Product name must not exceed 100 characters';
  }

  // Description validation
  if (!validators.isNotEmpty(formData.description)) {
    errors.description = 'Description is required';
  } else if (!validators.minLength(formData.description, 10)) {
    errors.description = 'Description must be at least 10 characters';
  } else if (!validators.maxLength(formData.description, 1000)) {
    errors.description = 'Description must not exceed 1000 characters';
  }

  // Price validation
  if (!formData.price || formData.price === '') {
    errors.price = 'Price is required';
  } else if (!validators.isValidPrice(formData.price)) {
    errors.price = 'Price must be a positive number with max 2 decimal places';
  } else if (parseFloat(formData.price) > 1000000) {
    errors.price = 'Price cannot exceed 1,000,000';
  }

  // Category validation
  if (!formData.categoryId) {
    errors.categoryId = 'Please select a category';
  }

  // Image URL validation
  if (!validators.isNotEmpty(formData.images)) {
    errors.images = 'Image URL is required';
  } else if (!validators.isValidUrl(formData.images)) {
    errors.images = 'Please enter a valid URL (e.g., https://example.com/image.jpg)';
  }

  return errors;
};

/**
 * Login form validation
 * @param {string} email - Email to validate
 * @returns {string|null} error message or null
 */
export const validateEmail = (email) => {
  if (!validators.isNotEmpty(email)) {
    return 'Email address is required';
  }
  if (!validators.isValidEmail(email)) {
    return 'Please enter a valid email address';
  }
  return null;
};