import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'gallery-noir-wishlist';

export function useWishlist() {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const toggle = useCallback((slug) => {
    setWishlist((prev) => 
      prev.includes(slug) 
        ? prev.filter((id) => id !== slug)
        : [...prev, slug]
    );
  }, []);

  const isWishlisted = useCallback((slug) => {
    return wishlist.includes(slug);
  }, [wishlist]);

  const count = wishlist.length;

  return { wishlist, toggle, isWishlisted, count };
}