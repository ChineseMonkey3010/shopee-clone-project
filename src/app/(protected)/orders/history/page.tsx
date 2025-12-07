// src/app/(protected)/orders/history/page.tsx
'use client';

import ProtectedRoute from '@/components/common/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import OrderHistory from '@/components/customer/OrderHistory';

export default function OrderHistoryPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['customer']}>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Order History</h1>
          <OrderHistory />
        </div>
      </div>
    </ProtectedRoute>
  );
}