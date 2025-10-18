import { Edit2, Trash2 } from 'lucide-react';
import Image from 'next/image';

export default function ProductDetail({ product, onClose, onEdit, onDelete }) {
  return (
    <div className="space-y-6">
      <div className="aspect-video bg-primary-light rounded-xl overflow-hidden relative">
        <Image
          src={product.images?.[0] || 'https://via.placeholder.com/800x450'}
          alt={product.name}
          fill
          className="object-cover"
        />
      </div>

      <div>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-primary mb-2">{product.name}</h3>
            <span className="inline-block bg-primary-green/10 text-primary-green px-3 py-1 rounded-lg text-sm font-medium">
              {product.category?.name || 'Uncategorized'}
            </span>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-primary-tan">${product.price?.toFixed(2)}</div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="font-semibold text-primary mb-2">Description</h4>
          <p className="text-primary-green leading-relaxed">{product.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-primary-green">Created:</span>
            <span className="ml-2 text-primary font-medium">
              {new Date(product.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div>
            <span className="text-primary-green">Updated:</span>
            <span className="ml-2 text-primary font-medium">
              {new Date(product.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          onClick={() => {
            onClose();
            onEdit(product);
          }}
          className="flex-1 bg-primary-green text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-green/90 transition-colors flex items-center justify-center gap-2"
        >
          <Edit2 className="w-4 h-4" />
          Edit Product
        </button>
        <button
          onClick={() => {
            onClose();
            onDelete(product);
          }}
          className="flex-1 bg-primary-red text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-red/90 transition-colors flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Delete Product
        </button>
      </div>
    </div>
  );
}