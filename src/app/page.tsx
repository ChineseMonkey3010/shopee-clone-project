'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push(userData?.role === 'seller' ? '/seller' : '/dashboard');
    } else if (!loading && !user) {
      router.push('/login');
    }
  }, [user, userData, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Shopee Clone</h1>
        <p className="text-xl text-gray-600 mb-8">Your one-stop e-commerce solution</p>
        {!user && (
          <div className="space-x-4">
            <Button 
              onClick={() => router.push('/login')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition duration-300"
            >
              Login
            </Button>
            <Button 
              onClick={() => router.push('/register')}
              className="px-6 py-3 bg-white text-indigo-600 border border-indigo-600 rounded-md hover:bg-gray-50 transition duration-300"
            >
              Register
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}