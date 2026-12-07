import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { backend, type Catalog } from './backend';
import { seedCategories, seedSettings } from '../data/seed';

interface StoreCtx extends Catalog { loading: boolean; refresh: () => Promise<void> }
const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cat, setCat] = useState<Catalog>({ products: [], categories: seedCategories, settings: seedSettings });
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    setCat(await backend.loadCatalog());
    setLoading(false);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return <Ctx.Provider value={{ ...cat, loading, refresh }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
