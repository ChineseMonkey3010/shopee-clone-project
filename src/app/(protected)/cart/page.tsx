'use client';

import { useCart } from '@/contexts/CartContext';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { Button } from '@/components/ui/Button';
import CartItem from '@/components/customer/CartItem';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, total, updateQuantity, removeItem, clearCart, createOrder } = useCart();
  const router = useRouter();

  const handleCheckout = async () => {
    const orderId = await createOrder();
    if (orderId) {
      router.push('/orders/history');
    }
  };

  if (items.length === 0) {
    return (
      <ProtectedRoute allowedRoles={['customer']}>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <div className="relative h-48 w-48 mx-auto mb-6">
                <div className="h-full w-full bg-gray-50 flex items-center justify-center">
                  <span className="text-gray-400">No items</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
              <p className="text-gray-600 mb-6">Looks like you haven't added any products to your cart yet.</p>
              <Button
                onClick={() => router.push('/dashboard')}
                className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['customer']}>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
            {items.length > 0 && (
              <Button
                variant="outline"
                onClick={() => {
                  if (window.confirm('Are you sure you want to clear your cart?')) {
                    clearCart();
                  }
                }}
                className="text-red-600 border-red-600 hover:bg-red-50"
              >
                Clear Cart
              </Button>
            )}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow overflow-hidden">
                {items.map(item => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </div>
              
              <div className="mt-6 flex flex-col sm:flex-row sm:justify-between gap-4">
                <Button
                  onClick={() => router.push('/dashboard')}
                  className="px-6 py-3 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Continue Shopping
                </Button>
                <Button
                  onClick={handleCheckout}
                  disabled={items.length === 0}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Proceed to Checkout
                </Button>
              </div>
            </div>
            
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow p-6 sticky top-6 h-fit">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                  <span>Rp{total.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>Rp0</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>Rp0</span>
                </div>
              </div>
              
              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>Rp{total.toLocaleString('id-ID')}</span>
                </div>
              </div>
              
              <Button
                onClick={handleCheckout}
                disabled={items.length === 0}
                className={`w-full py-3 font-medium rounded-md ${
                  items.length === 0
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {items.length === 0 ? 'No items to checkout' : 'Proceed to Checkout'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}