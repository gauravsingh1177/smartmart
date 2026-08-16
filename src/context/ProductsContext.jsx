import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { products as fallbackProducts, tabCatalogs } from "../data";

const ProductsContext = createContext({
  products: [],
  status: "idle",
  error: null,
  refresh: () => {},
});

const mergedFallbackProducts = [
  ...fallbackProducts,
  ...Object.values(tabCatalogs).flatMap((tab) => tab.items || []),
];

const dedupeProducts = (items = []) => {
  const seen = new Map();
  items.forEach((item) => {
    if (!item) return;
    const key = item.id ?? `${item.name}-${item.brand}-${item.cat}`;
    if (!seen.has(key)) {
      seen.set(key, item);
    }
  });
  return [...seen.values()];
};

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error(`Failed to load products (${response.status})`);
      }
      const data = await response.json();
      setProducts(dedupeProducts([...data, ...mergedFallbackProducts]));
      setStatus("ready");
    } catch (err) {
      console.warn("Products API failed", err);
      setProducts(dedupeProducts(mergedFallbackProducts));
      setError(err.message);
      setStatus("ready");
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <ProductsContext.Provider
      value={{ products, status, error, refresh: fetchProducts }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export const useProducts = () => useContext(ProductsContext);
