'use client';

import { useEffect, useState, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import ProductItem from '@/components/seller/ProductItem';
import DeleteConfirmationModal from '@/components/seller/DeleteConfirmationModal';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  image: string;
  sellerId: string;
  createdAt: Date;
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [productsToDelete, setProductsToDelete] = useState<string[]>([]);
  const { user } = useAuth();
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Cleanup function for the snapshot listener
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    setError(null);
    
    try {
      // Set up real-time listener for products
      const productsRef = collection(db, 'products');
      const q = query(
        productsRef, 
        where('sellerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      
      // Store the unsubscribe function
      unsubscribeRef.current = onSnapshot(q, (snapshot) => {
        const sellerProducts = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date()
          } as Product;
        });
        
        // Get unique categories
        const uniqueCategories = Array.from(new Set(sellerProducts.map(product => product.category)));
        setCategories(uniqueCategories);
        
        setProducts(sellerProducts);
        setFilteredProducts(sellerProducts);
        setLoading(false);
      }, (error) => {
        console.error('Error fetching products in real-time:', error);
        setError('Failed to load products. Please try again later.');
        setLoading(false);
      });
    } catch (err) {
      console.error('Error setting up real-time listener:', err);
      setError('Failed to set up real-time updates. Please try again later.');
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let filtered = [...products];
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }
    
    setFilteredProducts(filtered);
    
    // Reset to first page when filters change or products change
    setCurrentPage(1);
    
    // Clear selected products when filters change
    setSelectedProducts([]);
  }, [searchTerm, selectedCategory, products]);

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      toast.success('Product deleted successfully!');
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Failed to delete product. Please try again.');
    }
  };

  const handleDeleteSelectedProducts = async () => {
    if (productsToDelete.length === 0) return;
    
    try {
      const deletePromises = productsToDelete.map(id => 
        deleteDoc(doc(db, 'products', id))
      );
      
      await Promise.all(deletePromises);
      
      toast.success(`${productsToDelete.length} products deleted successfully!`);
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Error deleting products:', error);
      toast.error('Failed to delete products. Please try again.');
    }
  };

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  const selectAllProducts = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map(product => product.id));
    }
  };

  const openDeleteModal = (productId?: string) => {
    if (productId) {
      // Delete single product
      setProductToDelete(productId);
      setProductsToDelete([]);
    } else {
      // Delete multiple products
      setProductToDelete(null);
      setProductsToDelete(selectedProducts);
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setProductToDelete(null);
    setProductsToDelete([]);
  };

  const handleConfirmDelete = async () => {
    if (productToDelete) {
      await handleDeleteProduct(productToDelete);
    } else if (productsToDelete.length > 0) {
      await handleDeleteSelectedProducts();
    }
    closeDeleteModal();
  };

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <div className="h-4 w-4 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-4 w-24 bg-gray-300 rounded animate-pulse"></div>
            </div>
            <div className="flex space-x-4">
              <div className="w-64 h-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="w-40 h-8 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-gray-200 rounded-lg animate-pulse h-72">
              <div className="h-48 bg-gray-300 rounded-t-lg"></div>
              <div className="p-4">
                <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <div className="h-8 w-20 bg-gray-300 rounded animate-pulse"></div>
            <div className="flex space-x-2">
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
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

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              checked={selectedProducts.length > 0 && selectedProducts.length === filteredProducts.length}
              onChange={selectAllProducts}
              className="h-4 w-4 text-indigo-600 rounded"
            />
            <span className="text-sm text-gray-700">
              {selectedProducts.length} selected
            </span>
            {selectedProducts.length > 0 && (
              <Button
                variant="outline"
                onClick={() => openDeleteModal()}
                className="text-red-600 border-red-600 hover:bg-red-50"
              >
                Delete Selected
              </Button>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-64">
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">You haven't added any products yet.</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Add New Product
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {currentItems.map(product => (
              <ProductItem
                key={product.id}
                product={product}
                isSelected={selectedProducts.includes(product.id)}
                onToggleSelect={toggleProductSelection}
                onDelete={() => openDeleteModal(product.id)}
              />
            ))}
          </div>
          
          <div className="p-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
              <div className="text-sm text-gray-700 mb-4 sm:mb-0">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length} results
              </div>
              <div className="flex items-center">
                <span className="text-sm text-gray-700 mr-2">Items per page:</span>
                <Select 
                  value={itemsPerPage.toString()} 
                  onValueChange={(value) => {
                    setItemsPerPage(parseInt(value));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="15">15</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex space-x-2 ml-4">
                  <Button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 disabled:opacity-50"
                  >
                    Previous
                  </Button>
                  <div className="flex space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => {
                      if (page === currentPage) {
                        return (
                          <Button
                            key={page}
                            className="px-3 py-1 bg-indigo-600 text-white rounded-md"
                            disabled
                          >
                            {page}
                          </Button>
                        );
                      }
                      return (
                        <Button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                        >
                          {page}
                        </Button>
                      );
                    })}
                  </div>
                  <Button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 disabled:opacity-50"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        isSingleDelete={!!productToDelete}
        count={productsToDelete.length}
      />
    </div>
  );
}