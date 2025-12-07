// src/components/customer/CartItem.tsx
import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface CartItemProps {
  item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    stock: number;
  };
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const [quantity, setQuantity] = useState(item.quantity);
  const isOutOfStock = item.quantity > item.stock;
  
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 1) {
      setQuantity(value);
      onUpdateQuantity(item.id, value);
    }
  };

  const incrementQuantity = () => {
    if (quantity < item.stock) {
      const newQuantity = quantity + 1;
      setQuantity(newQuantity);
      onUpdateQuantity(item.id, newQuantity);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);
      onUpdateQuantity(item.id, newQuantity);
    }
  };

  return (
    <div className={`border-b last:border-b-0 ${isOutOfStock ? 'bg-red-50 border-l-4 border-red-500' : 'hover:bg-gray-50'}`}>
      <div className="grid grid-cols-4 md:grid-cols-6 items-center p-4">
        {/* Image */}
        <div className="col-span-1 md:col-span-2">
          <div className="relative h-24 w-24">
            <Image
              src={item.image || '/images/default-product.jpg'}
              alt={item.name}
              fill
              className="object-contain"
            />
          </div>
        </div>
        
        {/* Product Info */}
        <div className="col-span-3 md:col-span-2">
          <h3 className="font-medium text-gray-900 mb-1 line-clamp-1">{item.name}</h3>
          <p className="text-indigo-600 font-bold">
            Rp{item.price.toLocaleString('id-ID')}
          </p>
          {isOutOfStock && (
            <div className="text-red-600 text-sm mt-1 px-4 py-1 bg-red-100 rounded">
              Only {item.stock} available in stock. Please reduce quantity.
            </div>
          )}
        </div>
        
        {/* Quantity Controls */}
        <div className="col-span-2 md:col-span-1 flex items-center">
          <div className="flex items-center border rounded-md overflow-hidden">
            <button 
              onClick={decrementQuantity}
              className="px-2 py-1 bg-gray-100 hover:bg-gray-200"
              disabled={quantity <= 1}
            >
              -
            </button>
            <Input
              type="number"
              min="1"
              max={item.stock}
              value={quantity}
              onChange={handleQuantityChange}
              className="w-12 text-center border-0 focus:ring-0"
            />
            <button 
              onClick={incrementQuantity}
              className={`px-2 py-1 ${quantity >= item.stock ? 'bg-gray-200 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200'}`}
              disabled={quantity >= item.stock}
            >
              +
            </button>
          </div>
        </div>
        
        {/* Item Total and Remove */}
        <div className="col-span-2 md:col-span-1 text-right">
          <p className="font-bold text-gray-900 mb-1">
            Rp{(item.price * item.quantity).toLocaleString('id-ID')}
          </p>
          <Button
            variant="outline"
            onClick={() => onRemove(item.id)}
            className="text-red-600 border-red-600 hover:bg-red-50 text-sm px-3 py-1"
          >
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}