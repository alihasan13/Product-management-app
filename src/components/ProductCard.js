import { Edit2, Trash2 } from 'lucide-react';

export default function ProductCard({ product, onEdit, onDelete, onView }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <div
        className="aspect-square bg-primary-light relative overflow-hidden cursor-pointer"
        onClick={() => onView(product)}
      >
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/400'}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400?text=No+Image';
          }}
        />
        <div className="absolute top-2 right-2">
          <span className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-medium text-primary">
            {product.category?.name || 'Uncategorized'}
          </span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-primary mb-1 truncate" title={product.name}>
          {product.name}
        </h3>
        <p className="text-primary-green text-sm mb-3 line-clamp-2">
          {product.description}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary-tan">
            ${product.price?.toFixed(2)}
          </span>

          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(product);
              }}
              className="p-2 text-primary-green hover:text-primary-tan hover:bg-primary-light rounded-lg transition-colors"
              title="Edit"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(product);
              }}
              className="p-2 text-primary-green hover:text-primary-red hover:bg-primary-red/10 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}