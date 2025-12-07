// src/contexts/CartContext.tsx
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createOrder as createOrderInFirestore, getOrdersByUser } from '@/lib/orders';
import { Order, OrderItem } from '@/types/order';
import toast from 'react-hot-toast';

// Define the CartItem interface
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  stock: number;
  sellerId: string;
}

// Define the CartContextType interface
export interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>, quantity: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
  createOrder: () => Promise<string | null>;
  orders: Order[];
  loadingOrders: boolean;
}

// Create the context with proper default value
const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const { user } = useAuth();

  // Load cart from localStorage on initial render
  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      try {
        setItems(JSON.parse(storedCart));
      } catch (error) {
        console.error('Error parsing cart from localStorage:', error);
        setItems([]);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  // Load orders from Firestore when user changes
  useEffect(() => {
    if (!user) {
      setOrders([]);
      setLoadingOrders(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoadingOrders(true);
        const userOrders = await getOrdersByUser(user.uid);
        setOrders(userOrders);
      } catch (error) {
        console.error('Error loading orders:', error);
        toast.error('Failed to load order history. Please try again later.');
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrders();
  }, [user]);

  const addItem = (item: Omit<CartItem, 'quantity'>, quantity: number) => {
    if (quantity <= 0) {
      toast.error('Quantity must be at least 1');
      return;
    }
    
    if (quantity > item.stock) {
      toast.error(`Only ${item.stock} items available in stock`);
      return;
    }

    setItems(prevItems => {
      const existingItem = prevItems.find(i => i.id === item.id);
      if (existingItem) {
        return prevItems.map(i => 
          i.id === item.id ? { ...i, quantity: Math.min(i.quantity + quantity, item.stock) } : i
        );
      }
      return [...prevItems, { ...item, quantity }];
    });
  };

  const removeItem = (id: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== id));
    toast.success('Item removed from cart');
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }

    setItems(prevItems => 
      prevItems.map(item => 
        item.id === id 
          ? { ...item, quantity: Math.min(quantity, item.stock) } 
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    toast.success('Cart cleared');
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const createOrder = async (): Promise<string | null> => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return null;
    }

    if (!user) {
      toast.error('Please login to place an order');
      return null;
    }

    try {
      const orderItems = items.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      }));

      const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      
      const newOrder = {
        userId: user.uid,
        items: orderItems,
        total,
        status: 'pending' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const createdOrder = await createOrderInFirestore(newOrder);
      
      // Update local orders state
      setOrders(prev => [createdOrder, ...prev]);
      
      clearCart();
      toast.success('Order placed successfully!');
      return createdOrder.id;
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to place order. Please try again.');
      return null;
    }
  };

  return (
    <CartContext.Provider 
      value={{ 
        items, 
        addItem, 
        removeItem, 
        updateQuantity, 
        clearCart, 
        total,
        itemCount,
        createOrder,
        orders,
        loadingOrders
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Fix the useCart hook
export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (context === null) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}