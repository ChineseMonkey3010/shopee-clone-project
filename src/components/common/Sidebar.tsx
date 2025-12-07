// src/components/common/Sidebar.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

interface Category {
  id: string;
  name: string;
  count: number;
}

export default function Sidebar() {
  const { user, userData } = useAuth();
  const pathname = usePathname();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        setError(null);
        
        if (!user) {
          // Default categories for guests
          setCategories([
            { id: 'electronics', name: 'Electronics', count: 0 },
            { id: 'clothing', name: 'Clothing', count: 0 },
            { id: 'home', name: 'Home & Kitchen', count: 0 },
            { id: 'beauty', name: 'Beauty', count: 0 },
            { id: 'sports', name: 'Sports', count: 0 }
          ]);
          return;
        }

        // For customers, get all categories with product counts
        if (userData?.role === 'customer') {
          const productsRef = collection(db, 'products');
          const snapshot = await getDocs(productsRef);
          
          const categoryCounts: Record<string, number> = {};
          snapshot.docs.forEach(doc => {
            const product = doc.data();
            const category = product.category?.toLowerCase() || 'other';
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
          });

          const categoryList = Object.entries(categoryCounts).map(([id, count]) => ({
            id,
            name: id.charAt(0).toUpperCase() + id.slice(1),
            count
          }));

          setCategories(categoryList.sort((a, b) => b.count - a.count));
        } 
        // For sellers, get only their product categories
        else if (userData?.role === 'seller') {
          const productsRef = collection(db, 'products');
          const q = query(productsRef, where('sellerId', '==', user.uid));
          const snapshot = await getDocs(q);
          
          const categoryCounts: Record<string, number> = {};
          snapshot.docs.forEach(doc => {
            const product = doc.data();
            const category = product.category?.toLowerCase() || 'other';
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
          });

          const categoryList = Object.entries(categoryCounts).map(([id, count]) => ({
            id,
            name: id.charAt(0).toUpperCase() + id.slice(1),
            count
          }));

          setCategories(categoryList.sort((a, b) => b.count - a.count));
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories');
        
        // Set default categories on error
        setCategories([
          { id: 'electronics', name: 'Electronics', count: 0 },
          { id: 'clothing', name: 'Clothing', count: 0 },
          { id: 'home', name: 'Home & Kitchen', count: 0 },
          { id: 'beauty', name: 'Beauty', count: 0 },
          { id: 'sports', name: 'Sports', count: 0 }
        ]);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, [user, userData]);

  // Customer sidebar menu items
  const customerMenu = [
    { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: '📊' },
    { id: 'products', label: 'All Products', href: '/products', icon: '🛍️' },
    { id: 'cart', label: 'Cart', href: '/cart', icon: '🛒' },
    { id: 'orders', label: 'Order History', href: '/orders/history', icon: '📦' }
  ];

  // Seller sidebar menu items
  const sellerMenu = [
    { id: 'dashboard', label: 'Dashboard', href: '/seller', icon: '📊' },
    { id: 'add-product', label: 'Add Product', href: '/seller#product-form', icon: '➕' },
    { id: 'products', label: 'My Products', href: '/seller', icon: '📋' },
    { id: 'orders', label: 'Order History', href: '/orders/history', icon: '📦' }
  ];

  const getMenuItems = () => {
    if (!user) return [];
    return userData?.role === 'seller' ? sellerMenu : customerMenu;
  };

  const isActive = (href: string) => {
    if (href === '/dashboard' && pathname === '/') return true;
    return pathname === href;
  };

  return (
    <div className="hidden lg:block w-64 bg-white shadow-md rounded-lg overflow-hidden h-fit sticky top-6">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">Navigation</h2>
      </div>
      
      <div className="p-4">
        <div className="space-y-1">
          {getMenuItems().map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={`flex items-center px-4 py-2 rounded-md transition-colors ${
                isActive(item.href)
                  ? 'bg-indigo-100 text-indigo-800 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Categories
        </h3>
        
        {error && (
          <div className="text-red-600 text-sm mb-2">
            {error}
          </div>
        )}
        
        {loadingCategories ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-6 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {categories.map((category) => {
              const isCategoryActive = pathname.includes(`/category/${category.id}`);
              return (
                <Link
                  key={category.id}
                  href={`/products?category=${category.id}`}
                  className={`flex justify-between items-center px-4 py-2 rounded-md transition-colors ${
                    isCategoryActive
                      ? 'bg-indigo-100 text-indigo-800 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span>{category.name}</span>
                  <span className={`text-xs ${
                    isCategoryActive ? 'text-indigo-800' : 'text-gray-500'
                  }`}>
                    {category.count}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      
      {user && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-800 font-medium">
              {userData?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="font-medium text-gray-900">{userData?.name || 'User'}</p>
              <p className="text-xs text-gray-500 capitalize">{userData?.role || 'user'} account</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}