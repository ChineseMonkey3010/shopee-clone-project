// src/components/customer/ProductDetail.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useCart } from '@/contexts/CartContext';
import toast from 'react-hot-toast';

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

interface ProductDetailProps {
  product: Product;
  onAddToCart: (quantity: number) => void;
}

export default function ProductDetail({ product, onAddToCart }: ProductDetailProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (quantity <= 0) {
      toast.error('Quantity must be at least 1');
      return;
    }
    
    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} items available in stock`);
      return;
    }
    
    onAddToCart(quantity);
  };

  const handleQuantityChange = (value: string) => {
    const numValue = parseInt(value);
    if (!isNaN(numValue) && numValue >= 1) {
      setQuantity(numValue);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
        {/* Product Image */}
        <div className="relative h-80 w-full">
          <Image
            src={product.image || '/images/default-product.jpg'}
            alt={product.name}
            fill
            className="object-contain p-4"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
        
        {/* Product Details */}
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
          
          <div className="flex items-center mb-4">
            <span className="text-2xl font-bold text-indigo-600">
              Rp{product.price.toLocaleString('id-ID')}
            </span>
            {product.stock > 0 ? (
              <span className="ml-4 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                {product.stock} in stock
              </span>
            ) : (
              <span className="ml-4 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                Out of stock
              </span>
            )}
          </div>
          
          <p className="text-gray-700 mb-6">{product.description}</p>
          
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Category:</h3>
            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full">
              {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
            </span>
          </div>
          
          <div className="mt-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Quantity:</h3>
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center border rounded-md overflow-hidden">
                <button 
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200"
                >
                  -
                </button>
                <Input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => handleQuantityChange(e.target.value)}
                  className="w-16 text-center border-0 focus:ring-0"
                />
                <button 
                  onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200"
                >
                  +
                </button>
              </div>
              {product.stock > 0 && (
                <span className="text-sm text-gray-500">
                  Max: {product.stock}
                </span>
              )}
            </div>
            
            {product.stock > 0 ? (
              <Button
                onClick={handleAddToCart}
                className="w-full py-3 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 transition-colors"
              >
                Add to Cart
              </Button>
            ) : (
              <Button
                disabled
                className="w-full py-3 bg-gray-400 text-white font-medium rounded-md cursor-not-allowed"
              >
                Out of Stock
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}