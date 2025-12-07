'use client';

import { useState, useEffect, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import toast from 'react-hot-toast';

interface ProductFormProps {
  onSuccess?: () => void;
}

export default function ProductForm({ onSuccess }: ProductFormProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { user } = useAuth();
  const isMounted = useRef(true);
  const isSubmitting = useRef(false);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (isMounted.current && !isSubmitting.current) {
      setIsLoading(false);
    }
  }, [user]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (name.trim().length < 5) {
      newErrors.name = 'Product name must be at least 5 characters long';
    }
    
    if (!price || parseFloat(price) <= 0) {
      newErrors.price = 'Product price must be greater than 0';
    }
    
    if (!stock || parseInt(stock) <= 0) {
      newErrors.stock = 'Product stock must be greater than 0';
    }
    
    if (!category) {
      newErrors.category = 'Please select a product category';
    }
    
    if (description.trim().length === 0) {
      newErrors.description = 'Please enter a product description';
    }
    
    // URL validation (optional)
    if (imageUrl && !/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/.test(imageUrl)) {
      newErrors.imageUrl = 'Please enter a valid image URL';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLoading || !user || !validateForm() || isSubmitting.current) {
      return;
    }
    
    setIsLoading(true);
    isSubmitting.current = true;

    try {
      const finalImageUrl = imageUrl.trim() || 'https://via.placeholder.com/300/000000/FFFFFF?text=No+Image';
      
      const productData = {
        name: name.trim(),
        price: parseFloat(price),
        stock: parseInt(stock),
        category: category.toLowerCase(),
        description: description.trim(),
        image: finalImageUrl,
        sellerId: user.uid,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await addDoc(collection(db, 'products'), productData);
      
      toast.success('Product added successfully!');
      
      // Reset form
      setName('');
      setPrice('');
      setStock('');
      setCategory('');
      setDescription('');
      setImageUrl('');
      
      if (onSuccess && isMounted.current) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error adding product:', error);
      let errorMessage = 'Failed to add product. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('permission-denied')) {
          errorMessage = 'You do not have permission to add products. Please contact support.';
        } else if (error.message.includes('network')) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error(errorMessage);
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
      isSubmitting.current = false;
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Product Name *
            </label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
          </div>
          
          {/* Price */}
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
              Price (Rp) *
            </label>
            <Input
              id="price"
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={errors.price ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.price && <p className="mt-1 text-sm text-red-500">{errors.price}</p>}
          </div>
          
          {/* Stock */}
          <div>
            <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-1">
              Stock Quantity *
            </label>
            <Input
              id="stock"
              type="number"
              min="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={errors.stock ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.stock && <p className="mt-1 text-sm text-red-500">{errors.stock}</p>}
          </div>
          
          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <Select 
              value={category} 
              onValueChange={setCategory}
              disabled={isLoading}
            >
              <SelectTrigger className={`w-full ${errors.category ? 'border-red-500' : 'border-gray-300'} text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500`}>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="electronics" className="text-gray-900">Electronics</SelectItem>
                <SelectItem value="clothing" className="text-gray-900">Clothing</SelectItem>
                <SelectItem value="home" className="text-gray-900">Home & Kitchen</SelectItem>
                <SelectItem value="beauty" className="text-gray-900">Beauty & Personal Care</SelectItem>
                <SelectItem value="sports" className="text-gray-900">Sports & Outdoors</SelectItem>
                <SelectItem value="books" className="text-gray-900">Books</SelectItem>
                <SelectItem value="toys" className="text-gray-900">Toys & Games</SelectItem>
                <SelectItem value="other" className="text-gray-900">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.category && <p className="mt-1 text-sm text-red-500">{errors.category}</p>}
          </div>
          
          {/* Description */}
          <div className="md:col-span-2">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className={`w-full px-3 py-2 border ${errors.description ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900`}
              placeholder="Enter product description..."
              disabled={isLoading}
            />
            {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description}</p>}
          </div>
          
          {/* Product Image URL */}
          <div className="md:col-span-2">
            <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
              Product Image URL (optional)
            </label>
            <Input
              id="imageUrl"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value.trim())}
              placeholder="https://example.com/image.jpg"
              className={errors.imageUrl ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.imageUrl && <p className="mt-1 text-sm text-red-500">{errors.imageUrl}</p>}
            <p className="mt-1 text-sm text-gray-500">
              Leave empty to use default product image (supported formats: jpg, jpeg, png, gif, webp)
            </p>
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {isLoading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adding product...
              </span>
            ) : (
              'Add Product'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}