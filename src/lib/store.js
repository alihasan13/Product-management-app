import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from './api';
import { isAuthenticationError, formatErrorForDisplay } from './errorHandler';

/**
 * Authentication slice
 */
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: null,
    user: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCredentials: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.error = null;
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.error = null;
    },
    setAuthError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
});

/**
 * Async thunk for fetching products
 */
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ token, params = {} }, { rejectWithValue }) => {
    try {
      const data = await apiService.getProducts(token, params);
      return data;
    } catch (error) {
      return rejectWithValue(formatErrorForDisplay(error));
    }
  }
);

/**
 * Async thunk for searching products
 */
export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async ({ token, searchQuery }, { rejectWithValue }) => {
    try {
      const data = await apiService.searchProducts(token, searchQuery);
      return data;
    } catch (error) {
      return rejectWithValue(formatErrorForDisplay(error));
    }
  }
);

/**
 * Async thunk for creating product
 */
export const createProduct = createAsyncThunk(
  'products/createProduct',
  async ({ token, productData }, { rejectWithValue }) => {
    try {
      const data = await apiService.createProduct(token, productData);
      return data;
    } catch (error) {
      return rejectWithValue(formatErrorForDisplay(error));
    }
  }
);

/**
 * Async thunk for updating product
 */
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ token, id, productData }, { rejectWithValue }) => {
    try {
      const data = await apiService.updateProduct(token, id, productData);
      return data;
    } catch (error) {
      return rejectWithValue(formatErrorForDisplay(error));
    }
  }
);

/**
 * Async thunk for deleting product
 */
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async ({ token, id }, { rejectWithValue }) => {
    try {
      await apiService.deleteProduct(token, id);
      return id;
    } catch (error) {
      return rejectWithValue(formatErrorForDisplay(error));
    }
  }
);

/**
 * Products slice with async thunks
 */
const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    loading: false,
    error: null,
    searchQuery: '',
    currentPage: 1,
    itemsPerPage: 12,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
      state.currentPage = 1; // Reset to first page on search
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    clearProducts: (state) => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Search products
      .addCase(searchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create product
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
        state.error = null;
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update product
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete product
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(p => p.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

/**
 * Async thunk for fetching categories
 */
export const fetchCategories = createAsyncThunk(
  'categories/fetchCategories',
  async (token, { rejectWithValue }) => {
    try {
      const data = await apiService.getCategories(token);
      return data;
    } catch (error) {
      return rejectWithValue(formatErrorForDisplay(error));
    }
  }
);

/**
 * Categories slice
 */
const categoriesSlice = createSlice({
  name: 'categories',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCategoriesError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const { setCredentials, logout, setAuthError, clearAuthError } = authSlice.actions;
export const { clearError, setSearchQuery, setCurrentPage, clearProducts } = productsSlice.actions;
export const { clearCategoriesError } = categoriesSlice.actions;

// Selectors
export const selectAuth = (state) => state.auth;
export const selectProducts = (state) => state.products;
export const selectCategories = (state) => state.categories;
export const selectPaginatedProducts = (state) => {
  const { items, currentPage, itemsPerPage } = state.products;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  return items.slice(startIndex, endIndex);
};
export const selectTotalPages = (state) => {
  const { items, itemsPerPage } = state.products;
  return Math.ceil(items.length / itemsPerPage);
};

/**
 * Configure and create store
 */
export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    products: productsSlice.reducer,
    categories: categoriesSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serialization check
        ignoredActions: ['products/fetchProducts/rejected'],
      },
    }),
});