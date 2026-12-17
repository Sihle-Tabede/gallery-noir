/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../api/client';
import { errorMessage } from '../lib/errors';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);
const EMPTY_STATE = { owner: null, items: [], error: '' };

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState(EMPTY_STATE);
  const [revision, setRevision] = useState(0);
  const pending = useRef(new Set());

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    api
      .get('/wishlist')
      .then(({ data }) => active && setState({ owner: user.id, items: data, error: '' }))
      .catch(() => active && setState({
        owner: user.id,
        items: [],
        error: 'Your saved works could not be loaded. Please retry.',
      }));
    return () => {
      active = false;
    };
  }, [user, revision]);

  // State that belongs to a previous account is never exposed, even for one render.
  const owned = Boolean(user) && state.owner === user.id;
  const wishlist = owned ? state.items : [];
  const loading = Boolean(user) && !owned;

  const toggle = async (slug) => {
    if (!user) {
      toast('Sign in to save works to your wishlist.', {
        action: { label: 'Sign in', onClick: () => navigate('/login') },
      });
      return;
    }

    const key = `${user.id}:${slug}`;
    if (loading || pending.current.has(key)) return;
    pending.current.add(key);

    const saved = wishlist.includes(slug);
    try {
      await api[saved ? 'delete' : 'put'](`/wishlist/${encodeURIComponent(slug)}`);
      setState((current) => current.owner !== user.id ? current : {
        ...current,
        items: saved ? current.items.filter((item) => item !== slug) : [...new Set([...current.items, slug])],
      });
      toast.success(saved ? 'Removed from your wishlist' : 'Saved to your wishlist');
    } catch (error) {
      toast.error(errorMessage(error, 'Your wishlist could not be updated.'));
    } finally {
      pending.current.delete(key);
    }
  };

  const value = {
    wishlist,
    count: wishlist.length,
    loading,
    error: owned ? state.error : '',
    toggle,
    isWishlisted: (slug) => wishlist.includes(slug),
    retry: () => setRevision((n) => n + 1),
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
