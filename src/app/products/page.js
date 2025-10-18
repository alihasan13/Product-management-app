'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchProducts,
  searchProducts,
  createProduct as createProductThunk,
  updateProduct as updateProductThunk,
  deleteProduct as deleteProductThunk,
  fetchCategories,
  logout,
  setSearchQuery,
  setCurrentPage,
  selectAuth,
  selectProducts,
  selectCategories,
  selectPaginatedProducts,
  selectTotalPages,
} from '@/lib/store';
import { Search, Plus, LogOut, ShoppingBag, Loader2 } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import ProductForm from '@/components/ProductForm';
import ProductDetail from '@/components/ProductDetail';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { isAuthenticationError } from '@/lib/errorHandler';

export default function ProductsPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  
  // Redux selectors
  const { token, user } = useSelector(selectAuth);
  const { loading, error, searchQuery } = useSelector(selectProducts);
  const { items: categories } = useSelector(selectCategories);
  const paginatedProducts = useSelector(selectPaginatedProducts);
  const totalPages = useSelector(selectTotalPages);
  const currentPage = useSelector((state) => state.products.currentPage);

  // Local state for modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!token) {
      router.push('/login');
    }
  }, [token, router]);

  // Load initial data
  useEffect(() => {
    if (token) {
      loadInitialData();
    }
  }, [token]);

  // Handle search with debounce
  useEffect(() => {
    if (!token) return;

    const delaySearch = setTimeout(() => {
      if (searchInput.trim()) {
        dispatch(searchProducts({ token, searchQuery: searchInput }));
      } else {
        dispatch(fetchProducts({ token, params: { offset: 0, limit: 50 } }));
      }
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchInput, token, dispatch]);

  // Handle authentication errors
  useEffect(() => {
    if (error && error.isAuthError) {
      dispatch(logout());
      router.push('/login');
    }
  }, [error, dispatch, router]);

  /**
   * Load initial data (products and categories)
   */
  const loadInitialData = async () => {
    try {
      await Promise.all([
        dispatch(fetchProducts({ token, params: { offset: 0, limit: 50 } })).unwrap(),
        dispatch(fetchCategories(token)).unwrap(),
      ]);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  /**
   * Handle product creation
   */
  const handleCreateProduct = async (data) => {
    try {
      await dispatch(createProductThunk({ token, productData: data })).unwrap();
      setShowCreateModal(false);
    } catch (err) {
      throw new Error(err.message || 'Failed to create product');
    }
  };

  /**
   * Handle product update
   */
  const handleUpdateProduct = async (data) => {
    try {
      await dispatch(
        updateProductThunk({
          token,
          id: editingProduct.id,
          productData: data,
        })
      ).unwrap();
      setEditingProduct(null);
    } catch (err) {
      throw new Error(err.message || 'Failed to update product');
    }
  };

  /**
   * Handle product deletion
   */
  const handleDeleteProduct = async () => {
    setDeleteLoading(true);
    try {
      await dispatch(
        deleteProductThunk({
          token,
          id: deletingProduct.id,
        })
      ).unwrap();
      setDeletingProduct(null);
    } catch (err) {
      console.error('Delete failed:', err);
      alert(err.message || 'Failed to delete product');
    } finally {
      setDeleteLoading(false);
    }
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  /**
   * Handle page change
   */
  const handlePageChange = (page) => {
    dispatch(setCurrentPage(page));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Show loading if not authenticated yet
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-light">
        <Loader2 className="w-8 h-8 animate-spin text-primary-green" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-light">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-green to-primary-tan rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-primary">Product Manager</h1>
                <p className="text-xs text-primary-green">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary-light rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-primary">Products</h2>
              <p className="text-primary-green mt-1">Manage your product inventory</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-primary-green to-primary-tan text-white px-6 py-3 rounded-lg font-medium hover:from-primary-green/90 hover:to-primary-tan/90 transition-all flex items-center gap-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Add Product
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-green" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products by name..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Error Message */}
        {error && !error.isAuthError && (
          <div className="mb-6 bg-primary-red/10 border border-primary-red/20 rounded-lg p-4 text-primary-red">
            {error.message || 'An error occurred. Please try again.'}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-green" />
          </div>
        ) : paginatedProducts.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-primary-light rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 text-primary-green" />
            </div>
            <h3 className="text-lg font-semibold text-primary mb-2">No products found</h3>
            <p className="text-primary-green mb-6">
              {searchInput ? 'Try adjusting your search terms' : 'Get started by creating your first product'}
            </p>
            {!searchInput && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-primary-green text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-green/90 transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Create Product
              </button>
            )}
          </div>
        ) : (
          /* Products Grid */
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={setEditingProduct}
                  onDelete={setDeletingProduct}
                  onView={setViewingProduct}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-primary hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>

                <div className="flex gap-2">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let page;
                    if (totalPages <= 5) {
                      page = i + 1;
                    } else if (currentPage <= 3) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      page = totalPages - 4 + i;
                    } else {
                      page = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                          currentPage === page
                            ? 'bg-primary-green text-white'
                            : 'border border-gray-300 text-primary hover:bg-white'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-primary hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Product">
        <ProductForm categories={categories} onSubmit={handleCreateProduct} onCancel={() => setShowCreateModal(false)} />
      </Modal>

      <Modal isOpen={!!editingProduct} onClose={() => setEditingProduct(null)} title="Edit Product">
        {editingProduct && (
          <ProductForm
            product={editingProduct}
            categories={categories}
            onSubmit={handleUpdateProduct}
            onCancel={() => setEditingProduct(null)}
          />
        )}
      </Modal>

      <Modal isOpen={!!viewingProduct} onClose={() => setViewingProduct(null)} title="Product Details">
        {viewingProduct && (
          <ProductDetail
            product={viewingProduct}
            onClose={() => setViewingProduct(null)}
            onEdit={setEditingProduct}
            onDelete={setDeletingProduct}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message={`Are you sure you want to delete "${deletingProduct?.name}"? This action cannot be undone.`}
        loading={deleteLoading}
      />
    </div>
  );
}