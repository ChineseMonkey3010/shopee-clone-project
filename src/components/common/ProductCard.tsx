import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  description: string;
  category: string;
  sellerId: string;
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <Link href={`/product/${product.id}`}>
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
          <h3 className="font-semibold text-lg mb-1 line-clamp-1">{product.name}</h3>
          <p className="text-indigo-600 font-bold">
            Rp{product.price.toLocaleString('id-ID')}
          </p>
          <p className="text-gray-500 text-sm mt-1">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>
        </div>
      </Link>
    </div>
  );
}