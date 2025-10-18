'use client';

import { useState, useEffect } from 'react';
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { validateProductForm } from '@/lib/validation';

export default function ProductForm({ product, categories, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    categoryId: product?.category?.id || '',
    images: product?.images?.[0] || '',
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // Real-time validation on change (only for touched fields)
  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      const validationErrors = validateProductForm(formData);
      
      // Only show errors for touched fields
      const filteredErrors = {};
      Object.keys(validationErrors).forEach(key => {
        if (touched[key]) {
          filteredErrors[key] = validationErrors[key];
        }
      });
      
      setErrors(filteredErrors);
    }
  }, [formData, touched]);

  /**
   * Handle input change
   */
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setSubmitError(null); // Clear submit error when user makes changes
  };

  /**
   * Handle input blur (mark field as touched)
   */
  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    // Mark all fields as touched
    const allTouched = {
      name: true,
      description: true,
      price: true,
      categoryId: true,
      images: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const validationErrors = validateProductForm(formData);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const data = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        categoryId: formData.categoryId,
        images: [formData.images.trim()],
      };

      await onSubmit(data);
    } catch (err) {
      setSubmitError(err.message || 'Failed to save product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get input class based on validation state
   */
  const getInputClass = (fieldName) => {
    const baseClass = 'w-full px-4 py-3 border rounded-lg transition-all focus:ring-2 focus:outline-none';
    
    if (errors[fieldName] && touched[fieldName]) {
      return `${baseClass} border-primary-red focus:ring-primary-red/20 focus:border-primary-red`;
    }
    
    if (touched[fieldName] && !errors[fieldName] && formData[fieldName]) {
      return `${baseClass} border-green-500 focus:ring-primary-green/20 focus:border-primary-green`;
    }
    
    return `${baseClass} border-gray-300 focus:ring-primary-green focus:border-transparent`;
  };

  /**
   * Render field validation icon
   */
  const renderValidationIcon = (fieldName) => {
    if (!touched[fieldName]) return null;
    
    if (errors[fieldName]) {
      return <AlertCircle className="w-5 h-5 text-primary-red absolute right-3 top-1/2 -translate-y-1/2" />;
    }
    
    if (formData[fieldName]) {
      return <CheckCircle className="w-5 h-5 text-green-500 absolute right-3 top-1/2 -translate-y-1/2" />;
    }
    
    return null;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Product Name */}
      <div>
        <label className="block text-sm font-medium text-primary mb-2">
          Product Name *
        </label>
        <div className="relative">
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            className={getInputClass('name')}
            placeholder="Enter product name (min 3 characters)"
            disabled={loading}
          />
          {renderValidationIcon('name')}
        </div>
        {errors.name && touched.name && (
          <p className="mt-1 text-sm text-primary-red flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.name}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-primary mb-2">
          Description *
        </label>
        <div className="relative">
          <textarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            onBlur={() => handleBlur('description')}
            rows={4}
            className={getInputClass('description')}
            placeholder="Enter product description (min 10 characters)"
            disabled={loading}
          />
        </div>
        <div className="flex justify-between items-center mt-1">
          {errors.description && touched.description ? (
            <p className="text-sm text-primary-red flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.description}
            </p>
          ) : (
            <p className="text-sm text-primary-green">
              {formData.description.length}/1000 characters
            </p>
          )}
        </div>
      </div>

      {/* Price */}
      <div>
        <label className="block text-sm font-medium text-primary mb-2">
          Price *
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-green font-medium">
            $
          </div>
          <input
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => handleChange('price', e.target.value)}
            onBlur={() => handleBlur('price')}
            className={`${getInputClass('price')} pl-8`}
            placeholder="0.00"
            disabled={loading}
          />
          {renderValidationIcon('price')}
        </div>
        {errors.price && touched.price && (
          <p className="mt-1 text-sm text-primary-red flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.price}
          </p>
        )}
        {!errors.price && touched.price && formData.price && (
          <p className="mt-1 text-sm text-green-600 flex items-center gap-1">
            <CheckCircle className="w-4 h-4" />
            Valid price format
          </p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-primary mb-2">
          Category *
        </label>
        <div className="relative">
          <select
            value={formData.categoryId}
            onChange={(e) => handleChange('categoryId', e.target.value)}
            onBlur={() => handleBlur('categoryId')}
            className={getInputClass('categoryId')}
            disabled={loading}
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        {errors.categoryId && touched.categoryId && (
          <p className="mt-1 text-sm text-primary-red flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.categoryId}
          </p>
        )}
      </div>

      {/* Image URL */}
      <div>
        <label className="block text-sm font-medium text-primary mb-2">
          Image URL *
        </label>
        <div className="relative">
          <input
            type="url"
            value={formData.images}
            onChange={(e) => handleChange('images', e.target.value)}
            onBlur={() => handleBlur('images')}
            className={getInputClass('images')}
            placeholder="https://example.com/image.jpg"
            disabled={loading}
          />
          {renderValidationIcon('images')}
        </div>
        {errors.images && touched.images && (
          <p className="mt-1 text-sm text-primary-red flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.images}
          </p>
        )}
        {!errors.images && touched.images && formData.images && (
          <div className="mt-2">
            <img
              src={formData.images}
              alt="Preview"
              className="w-full h-40 object-cover rounded-lg border border-gray-200"
              onError={(e) => {
                e.target.style.display = 'none';
                setErrors(prev => ({ ...prev, images: 'Invalid image URL' }));
              }}
            />
          </div>
        )}
      </div>

      {/* Submit Error */}
      {submitError && (
        <div className="bg-primary-red/10 border border-primary-red/20 rounded-lg p-3 flex items-center gap-2 text-primary-red text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-6 py-3 border border-gray-300 text-primary rounded-lg font-medium hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || Object.keys(errors).length > 0}
          className="flex-1 bg-gradient-to-r from-primary-green to-primary-tan text-white px-6 py-3 rounded-lg font-medium hover:from-primary-green/90 hover:to-primary-tan/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              {product ? 'Update Product' : 'Create Product'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}