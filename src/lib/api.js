import { parseApiError, handleNetworkError, logError } from './errorHandler';

const API_BASE = 'https://api.bitechx.com';
const REQUEST_TIMEOUT = 30000; // 30 seconds

/**
 * API Service class with comprehensive error handling
 */
class ApiService {
  /**
   * Make authenticated fetch request with timeout
   * @param {string} url - Request URL
   * @param {Object} options - Fetch options
   * @param {string} token - Authentication token
   * @returns {Promise<Response>}
   */
  async fetchWithTimeout(url, options = {}, token = null) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeout);
      return response;
    } catch (error) {
      clearTimeout(timeout);
      throw error;
    }
  }

  /**
   * Handle API response
   * @param {Response} response - Fetch response
   * @param {string} context - Context for error logging
   * @returns {Promise<Object>}
   */
  async handleResponse(response, context) {
    if (!response.ok) {
      const error = await parseApiError(response);
      logError(error, context);
      throw error;
    }

    try {
      return await response.json();
    } catch (error) {
      logError(error, `${context} - JSON parsing`);
      throw new Error('Invalid response format from server');
    }
  }

  /**
   * Authenticate user
   * @param {string} email - User email
   * @returns {Promise<Object>} Authentication response with token
   */
  async login(email) {
    try {
      const response = await this.fetchWithTimeout(
        `${API_BASE}/auth`,
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );

      return await this.handleResponse(response, 'login');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }

  /**
   * Get products with optional filters
   * @param {string} token - Authentication token
   * @param {Object} params - Query parameters
   * @returns {Promise<Array>} List of products
   */
  async getProducts(token, params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const url = `${API_BASE}/products${query ? '?' + query : ''}`;
      
      const response = await this.fetchWithTimeout(url, {}, token);
      return await this.handleResponse(response, 'getProducts');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }

  /**
   * Search products by name
   * @param {string} token - Authentication token
   * @param {string} searchedText - Search query
   * @returns {Promise<Array>} Matching products
   */
  async searchProducts(token, searchedText) {
    try {
      if (!searchedText || searchedText.trim().length === 0) {
        return [];
      }

      const response = await this.fetchWithTimeout(
        `${API_BASE}/products/search?searchedText=${encodeURIComponent(searchedText)}`,
        {},
        token
      );

      return await this.handleResponse(response, 'searchProducts');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }

  /**
   * Get single product by slug
   * @param {string} token - Authentication token
   * @param {string} slug - Product slug
   * @returns {Promise<Object>} Product details
   */
  async getProduct(token, slug) {
    try {
      const response = await this.fetchWithTimeout(
        `${API_BASE}/products/${slug}`,
        {},
        token
      );

      return await this.handleResponse(response, 'getProduct');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }

  /**
   * Create new product
   * @param {string} token - Authentication token
   * @param {Object} data - Product data
   * @returns {Promise<Object>} Created product
   */
  async createProduct(token, data) {
    try {
      // Validate data before sending
      if (!data.name || !data.price || !data.categoryId) {
        throw new Error('Missing required fields');
      }

      const response = await this.fetchWithTimeout(
        `${API_BASE}/products`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        },
        token
      );

      return await this.handleResponse(response, 'createProduct');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }

  /**
   * Update existing product
   * @param {string} token - Authentication token
   * @param {string} id - Product ID
   * @param {Object} data - Updated product data
   * @returns {Promise<Object>} Updated product
   */
  async updateProduct(token, id, data) {
    try {
      if (!id) {
        throw new Error('Product ID is required');
      }

      const response = await this.fetchWithTimeout(
        `${API_BASE}/products/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(data),
        },
        token
      );

      return await this.handleResponse(response, 'updateProduct');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }

  /**
   * Delete product
   * @param {string} token - Authentication token
   * @param {string} id - Product ID
   * @returns {Promise<Object>} Deletion response
   */
  async deleteProduct(token, id) {
    try {
      if (!id) {
        throw new Error('Product ID is required');
      }

      const response = await this.fetchWithTimeout(
        `${API_BASE}/products/${id}`,
        {
          method: 'DELETE',
        },
        token
      );

      return await this.handleResponse(response, 'deleteProduct');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }

  /**
   * Get all categories
   * @param {string} token - Authentication token
   * @returns {Promise<Array>} List of categories
   */
  async getCategories(token) {
    try {
      const response = await this.fetchWithTimeout(
        `${API_BASE}/categories`,
        {},
        token
      );

      return await this.handleResponse(response, 'getCategories');
    } catch (error) {
      if (error.name === 'TypeError') {
        throw handleNetworkError(error);
      }
      throw error;
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();