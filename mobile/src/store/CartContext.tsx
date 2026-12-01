import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OrderItem, Product } from '../types/models';
import { useAuth } from './AuthContext';

export interface CartEntry {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartEntry[];
  itemCount: number;
  subtotal: number;
  referralDiscount: number;
  total: number;
  applyWalletCredit: boolean;
  setApplyWalletCredit: (val: boolean) => void;
  getEffectivePrice: (product: Product) => number;
  addToCart: (product: Product, qty?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toOrderItems: () => OrderItem[];
}

const CART_STORAGE_KEY = 'califnco_cart_v1';

const CartContext = createContext<CartContextValue>({
  items: [],
  itemCount: 0,
  subtotal: 0,
  referralDiscount: 0,
  total: 0,
  applyWalletCredit: false,
  setApplyWalletCredit: () => {},
  getEffectivePrice: (p) => p.retailPrice,
  addToCart: () => {},
  updateQuantity: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  toOrderItems: () => [],
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isApprovedDealer } = useAuth();
  const [items, setItems] = useState<CartEntry[]>([]);
  const [applyWalletCredit, setApplyWalletCredit] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CART_STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setItems(JSON.parse(raw));
        } catch {
          setItems([]);
        }
      }
    });
  }, []);

  const persist = (next: CartEntry[]) => {
    setItems(next);
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  const getEffectivePrice = (product: Product) =>
    isApprovedDealer ? product.dealerPrice : product.retailPrice;

  const addToCart = (product: Product, qty?: number) => {
    const initialQty = qty ?? (isApprovedDealer ? product.minDealerQty : 1);
    const existing = items.find((i) => i.product.id === product.id);
    if (existing) {
      persist(
        items.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + (qty ?? 1) }
            : i
        )
      );
    } else {
      persist([...items, { product, quantity: Math.max(1, initialQty) }]);
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    persist(
      items.map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      )
    );
  };

  const removeFromCart = (productId: string) => {
    persist(items.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => {
    persist([]);
    setApplyWalletCredit(false);
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + getEffectivePrice(i.product) * i.quantity,
    0
  );

  const availableCredit = user?.walletCredits || 0;
  const referralDiscount =
    applyWalletCredit && subtotal > 0
      ? Math.min(availableCredit, Math.floor(subtotal * 0.25))
      : 0;
  const total = Math.max(0, subtotal - referralDiscount);

  const toOrderItems = (): OrderItem[] =>
    items.map((entry) => {
      const unitPrice = getEffectivePrice(entry.product);
      return {
        productId: entry.product.id,
        sku: entry.product.sku,
        name: entry.product.name,
        category: entry.product.category,
        imageUrl: entry.product.imageUrl,
        unitPrice,
        quantity: entry.quantity,
        lineTotal: unitPrice * entry.quantity,
      };
    });

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        referralDiscount,
        total,
        applyWalletCredit,
        setApplyWalletCredit,
        getEffectivePrice,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toOrderItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
