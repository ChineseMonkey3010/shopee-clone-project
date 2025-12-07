'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/components/common/ProductCard';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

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

export default function RecommendedProducts() {
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchRecommendedProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get all products
        const productsRef = collection(db, 'products');
        const productsSnapshot = await getDocs(productsRef);
        
        const allProducts = productsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        
        // Filter out products from the current user if they are a seller
        let filteredProducts = allProducts;
        if (user) {
          filteredProducts = allProducts.filter(product => product.sellerId !== user.uid);
        }
        
        // Get 10 random products
        const shuffled = [...filteredProducts].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 10);
        
        setRecommendedProducts(selected);
      } catch (err) {
        console.error('Error fetching recommended products:', err);
        setError('Failed to load recommended products. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendedProducts();
  }, [user]);

  if (loading) {
    return (
      <div className="py-8">
        <h2 className="text-2xl font-bold mb-4">Recommended Products</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, index) => (
            <div key={index} className="bg-gray-200 rounded-lg animate-pulse h-64">
              <div className="h-40 bg-gray-300 rounded-t-lg"></div>
              <div className="p-4">
                <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8">
        <h2 className="text-2xl font-bold mb-4">Recommended Products</h2>
        <div className="bg-red-50 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  if (recommendedProducts.length === 0) {
    return (
      <div className="py-8">
        <h2 className="text-2xl font-bold mb-4">Recommended Products</h2>
        <p className="text-gray-500">No recommended products available at the moment.</p>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Recommended Products</h2>
        <Link href="/products" className="text-indigo-600 hover:text-indigo-800 font-medium">
          View All
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {recommendedProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}