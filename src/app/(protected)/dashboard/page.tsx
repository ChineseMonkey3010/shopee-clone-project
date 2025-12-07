// src/app/(protected)/dashboard/page.tsx
'use client';

import ProtectedRoute from '@/components/common/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import RecommendedProducts from '@/components/customer/RecommendedProducts';
import ProductList from '@/components/customer/ProductList';
import Sidebar from '@/components/common/Sidebar';

export default function DashboardPage() {
  const { userData } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['customer']}>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {}
          <div className="lg:w-64">
            <Sidebar />
          </div>
          
          {}
          <div className="flex-1 lg:pl-0">
            <div className="px-4 py-6 sm:px-0">
              <h1 className="text-3xl font-bold text-red-500 mb-2">Welcome, {userData?.name}!</h1>
              <p className="text-red-500 mb-8">Explore our wide range of products</p>
              
              {}
              <RecommendedProducts />
              
              {}
              <ProductList />
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}