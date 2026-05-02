import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, doc, setDoc, deleteDoc, query, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { CartItem, Product } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }

    const cartRef = collection(db, 'users', user.uid, 'cart');
    const unsubscribe = onSnapshot(cartRef, (snapshot) => {
      const cartItems: CartItem[] = [];
      snapshot.forEach((doc) => {
        cartItems.push({ id: doc.id, ...doc.data() } as CartItem);
      });
      setItems(cartItems);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/cart`);
    });

    return () => unsubscribe();
  }, [user]);

  const addToCart = async (product: Product, quantity: number = 1) => {
    if (!user) return;
    const itemRef = doc(db, 'users', user.uid, 'cart', product.id);
    const existing = items.find(i => i.productId === product.id);
    
    try {
      await setDoc(itemRef, {
        productId: product.id,
        quantity: (existing?.quantity || 0) + quantity,
        addedAt: new Date().toISOString(),
        // We might want to store a snapshot of product details for easy display
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          images: product.images
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/cart/${product.id}`);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user || quantity < 1) return;
    const itemRef = doc(db, 'users', user.uid, 'cart', productId);
    try {
      await setDoc(itemRef, { quantity }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/cart/${productId}`);
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!user) return;
    const itemRef = doc(db, 'users', user.uid, 'cart', productId);
    try {
      await deleteDoc(itemRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cart/${productId}`);
    }
  };

  const clearCart = async () => {
    if (!user) return;
    const cartRef = collection(db, 'users', user.uid, 'cart');
    try {
        const snapshot = await getDocs(cartRef);
        const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
    } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cart`);
    }
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = items.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
