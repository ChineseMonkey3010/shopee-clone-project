// src/components/customer/OrderHistory.tsx
'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Order as OrderType, OrderItem as OrderItemType } from '@/types/order'; 
import Image from 'next/image';
import Link from 'next/link';

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  date: Date;
  status: 'pending' | 'completed' | 'cancelled';
}

export default function OrderHistory() {
  const { orders, loadingOrders } = useCart();
  const { user } = useAuth();
  const [displayOrders, setDisplayOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    
    const loadOrders = async () => {
      try {
        setError(null);
        // Convert Firestore orders to display format
        const formattedOrders = orders.map(order => ({
          id: order.id || '',
          items: order.items,
          total: order.total,
          date: order.createdAt instanceof Date ? order.createdAt : new Date(),
          status: order.status
        }));
        setDisplayOrders(formattedOrders);
      } catch (err) {
        console.error('Error loading orders:', err);
        setError('Failed to load order history. Please try again later.');
      }
    };

    loadOrders();
  }, [orders, user]);

  if (loadingOrders) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="animate-pulse flex space-x-4">
            <div className="rounded-full bg-gray-300 h-10 w-10"></div>
            <div className="flex-1 space-y-6 py-1">
              <div className="h-2 bg-gray-300 rounded"></div>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-4">
                  <div className="h-2 bg-gray-300 rounded col-span-2"></div>
                  <div className="h-2 bg-gray-300 rounded col-span-1"></div>
                </div>
                <div className="h-2 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
        {[...Array(3)].map((_, index) => (
          <div key={index} className="border-b last:border-b-0 p-6 animate-pulse">
            <div className="flex justify-between items-start mb-4">
              <div className="h-6 bg-gray-300 rounded w-48"></div>
              <div className="h-4 bg-gray-300 rounded w-24"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(2)].map((_, itemIndex) => (
                <div key={itemIndex} className="flex items-center space-x-4">
                  <div className="h-16 w-16 bg-gray-300 rounded"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-6">
          <div className="bg-red-50 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (displayOrders.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="text-center py-12">
          <div className="relative h-48 w-48 mx-auto mb-6">
            <Image
              src="/images/empty-orders.png"
              alt="Empty orders"
              fill
              className="object-contain"
            />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders found</h2>
          <p className="text-gray-600 mb-6">You haven't placed any orders yet.</p>
          <Link 
            href="/dashboard" 
            className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">Order History</h2>
        <p className="text-gray-600 mt-1">View your past purchases and order status</p>
      </div>
      
      <div className="divide-y divide-gray-200">
        {displayOrders.map(order => (
          <div key={order.id} className="p-6 hover:bg-gray-50">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Order #{order.id}</h3>
                <p className="text-gray-600 mt-1">
                  {order.date.toLocaleDateString('id-ID', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <span className={`mt-2 md:mt-0 px-3 py-1 rounded-full text-sm font-medium ${
                order.status === 'completed' ? 'bg-green-100 text-green-800' :
                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {order.items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-16 w-16 bg-gray-100 rounded-md overflow-hidden">
                            <Image
                              src={item.image}
                              alt={item.name}
                              width={64}
                              height={64}
                              className="h-full w-full object-contain p-1"
                            />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{item.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{item.quantity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">Rp{item.price.toLocaleString('id-ID')}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-indigo-600">
                          Rp{(item.price * item.quantity).toLocaleString('id-ID')}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="mt-4 flex flex-col sm:flex-row sm:justify-end sm:items-center">
              <div className="text-right">
                <div className="text-gray-500">Order Total:</div>
                <div className="text-xl font-bold text-indigo-600">
                  Rp{order.total.toLocaleString('id-ID')}
                </div>
              </div>
              <Link 
                href={`/orders/${order.id}`} 
                className="mt-4 sm:mt-0 sm:ml-6 text-indigo-600 hover:text-indigo-800 font-medium"
              >
                View Details →
              </Link>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-6 border-t border-gray-200 bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600">
            Showing {displayOrders.length} order{displayOrders.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}