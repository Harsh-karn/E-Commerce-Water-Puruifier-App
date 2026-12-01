import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase';
import { LOCAL_CATALOG } from '../constants/catalog';
import { Product } from '../types/models';

interface CatalogContextValue {
  products: Product[];
  loading: boolean;
  source: 'firestore' | 'local';
  getProductById: (id: string) => Product | undefined;
}

const CatalogContext = createContext<CatalogContextValue>({
  products: LOCAL_CATALOG,
  loading: false,
  source: 'local',
  getProductById: (id) => LOCAL_CATALOG.find((p) => p.id === id),
});

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(LOCAL_CATALOG);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [source, setSource] = useState<'firestore' | 'local'>('local');

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'products'), where('isActive', '==', true));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const remote = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }));
          remote.sort((a, b) => a.sku.localeCompare(b.sku));
          setProducts(remote);
          setSource('firestore');
        } else {
          // Keep bundled 55-item catalog until Firestore is seeded
          setProducts(LOCAL_CATALOG);
          setSource('local');
        }
        setLoading(false);
      },
      () => {
        setProducts(LOCAL_CATALOG);
        setSource('local');
        setLoading(false);
      }
    );

    return unsub;
  }, []);

  const getProductById = (id: string) => products.find((p) => p.id === id);

  return (
    <CatalogContext.Provider value={{ products, loading, source, getProductById }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  return useContext(CatalogContext);
}
