'use client';

import ProtectedRoute from '@/components/common/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import ProductList from '@/components/customer/ProductList';

export default function ProductsPage() {
  const { userData } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['customer']}>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Products</h1>
          <p className="text-gray-600 mb-8">Explore our complete product catalog</p>
          
          <ProductList />
        </div>
      </div>
    </ProtectedRoute>
  );
}