'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('customer' | 'seller')[];
  loading?: boolean;
}

export default function ProtectedRoute({ children, allowedRoles, loading: propsLoading }: ProtectedRouteProps) {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [shouldRender, setShouldRender] = useState(false);
  const isRedirecting = useRef(false);
  

  useEffect(() => {
    if (isRedirecting.current) return;
    
    if (loading) {
      return;
    }

    if (!user) {
      isRedirecting.current = true;
      router.push('/login');
      return;
    }

    if (allowedRoles && userData && !allowedRoles.includes(userData.role)) {
      isRedirecting.current = true;
      // Redirect based on user role
      if (userData.role === 'seller') {
        router.push('/seller');
      } else {
        router.push('/dashboard');
      }
      return;
    }

    setShouldRender(true);
  }, [user, userData, loading, allowedRoles, router, pathname]);

  // Reset redirect flag when component unmounts
  useEffect(() => {
    return () => {
      isRedirecting.current = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!shouldRender) {
    return null;
  }

  return <>{children}</>;
}