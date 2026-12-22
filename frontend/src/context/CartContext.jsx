/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'gallery-noir:cart';
const MAX_QUANTITY = 10;

const CartContext = createContext(null);

/** One line per artwork, and per product + size + colour combination. */
const lineKey = ({ kind, id, size, color }) => [kind, id, size || '', color || ''].join('|');

const readStoredCart = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored)
      ? stored.filter((line) => line && line.key && line.title && Number.isFinite(line.amount))
      : [];
  } catch {
    return [];
  }
};

/**
 * The shopping cart, kept in this browser. Lines carry what the drawer and checkout
 * show; the server re-prices and re-checks every item when an order is placed.
 */
export function CartProvider({ children }) {
  const [lines, setLines] = useState(readStoredCart);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  // Keep several open tabs in step.
  useEffect(() => {
    const sync = (event) => event.key === STORAGE_KEY && setLines(readStoredCart());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const add = useCallback((item, { quantity = 1, reveal = true } = {}) => {
    const line = { ...item, key: lineKey(item) };
    setLines((current) => {
      const existing = current.find((entry) => entry.key === line.key);
      if (!existing) return [...current, { ...line, quantity: item.kind === 'artwork' ? 1 : quantity }];
      if (item.kind === 'artwork') return current; // An original can only be bought once.
      return current.map((entry) => (entry.key === line.key
        ? { ...entry, quantity: Math.min(MAX_QUANTITY, entry.quantity + quantity) }
        : entry));
    });
    if (reveal) setOpen(true);
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setLines((current) => current.flatMap((line) => {
      if (line.key !== key) return [line];
      const next = Math.max(0, Math.min(MAX_QUANTITY, quantity));
      return next === 0 ? [] : [{ ...line, quantity: next }];
    }));
  }, []);

  const remove = useCallback((key) => setLines((current) => current.filter((line) => line.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => ({
    lines,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    subtotal: lines.reduce((total, line) => total + line.amount * line.quantity, 0),
    has: (kind, id) => lines.some((line) => line.kind === kind && String(line.id) === String(id)),
    add,
    setQuantity,
    remove,
    clear,
    maxQuantity: MAX_QUANTITY,
    open,
    setOpen,
  }), [lines, add, setQuantity, remove, clear, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}

/** Cart line for an available original. */
export const artworkLine = (artwork) => ({
  kind: 'artwork',
  id: artwork.id,
  slug: artwork.slug,
  title: artwork.title,
  image: artwork.image,
  amount: artwork.amount,
  meta: [artwork.medium, artwork.dimensions].filter(Boolean).join(' · '),
});

/** Cart line for a merch product in the chosen size and colour. */
export const productLine = (product, { size, color }) => ({
  kind: 'product',
  id: product.id,
  slug: product.slug,
  title: product.name,
  image: product.image,
  amount: product.amount,
  size: size || null,
  color: color || null,
  meta: [color, size && size !== 'One size' ? `Size ${size}` : null].filter(Boolean).join(' · ') || product.type,
});
