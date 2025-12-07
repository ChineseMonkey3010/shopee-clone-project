// src/app/layout.tsx
import { Providers } from './providers';
import './globals.css';
import Navbar from '@/components/common/Navbar';

export const metadata = {
  title: 'Shopee Clone',
  description: 'E-commerce platform built with Next.js and Firebase',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <footer className="bg-white shadow mt-8">
              <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
                <p className="text-center text-gray-500 text-sm">
                  &copy; {new Date().getFullYear()} Shopee Clone. All rights reserved.
                </p>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}