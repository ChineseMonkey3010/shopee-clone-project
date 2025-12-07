import Image from 'next/image';
import { Button } from '@/components/ui/Button';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  image: string;
  sellerId: string;
  createdAt: Date;
}

interface ProductItemProps {
  product: Product;
  isSelected: boolean;
  onToggleSelect: (productId: string) => void;
  onDelete: (productId: string) => void;
}

export default function ProductItem({ product, isSelected, onToggleSelect, onDelete }: ProductItemProps) {
  return (
    <div className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative h-48 w-full">
        <Image
          src={product.image || '/images/default-product.jpg'}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(product.id)}
            className="h-4 w-4 text-indigo-600 rounded"
          />
        </div>
        <p className="text-indigo-600 font-bold mt-1">
          Rp{product.price.toLocaleString('id-ID')}
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Stock: {product.stock}
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Category: {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
        </p>
        <p className="text-gray-500 text-sm mt-1 line-clamp-2">
          {product.description}
        </p>
        <div className="mt-4 flex justify-end">
          <Button
            variant="outline"
            onClick={() => onDelete(product.id)}
            className="text-red-600 border-red-600 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}