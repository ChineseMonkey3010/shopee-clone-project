// src/app/(protected)/seller/page.tsx
'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import ProductForm from '@/components/seller/ProductForm';
import ProductList from '@/components/seller/ProductList';

export default function SellerDashboardPage() {
  const { userData } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleProductAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <ProtectedRoute allowedRoles={['seller']}>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Seller Dashboard</h1>
          <p className="text-gray-600 mb-8">Manage your products and inventory</p>
          
          {/* Add New Product Section */}
          <div id="product-form" className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Add New Product</h2>
            <ProductForm onSuccess={handleProductAdded} />
          </div>
          
          {/* View Products Section */}
          <div key={refreshKey}>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Products</h2>
            <ProductList />
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}