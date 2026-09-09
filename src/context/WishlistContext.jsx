/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import api from '../api/client';
import { useAuth } from './AuthContext';
const Context = createContext(null);
export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState({ owner: null, items: [], loading: false, error: '' });
  const [revision, setRevision] = useState(0);
  const pending = useRef(new Set());
  useEffect(() => {
    if (!user) return;
    let active = true;
    api.get('/wishlist').then(({ data }) => { if (active) setState({ owner: user.id, items: data, loading: false, error: '' }); })
      .catch(() => { if (active) setState({ owner: user.id, items: [], loading: false, error: 'Your saved works could not be loaded. Please retry.' }); });
    return () => { active = false; };
  }, [user, revision]);
  const wishlist = user && state.owner === user.id ? state.items : [];
  const loading = Boolean(user && state.owner !== user.id);
  const toggle = async (slug) => {
    if (!user) { toast('Sign in to save works to your personal wishlist.', { action: { label: 'Sign in', onClick: () => window.location.assign('/login') } }); return; }
    if (loading || pending.current.has(`${user.id}:${slug}`)) return;
    const key = `${user.id}:${slug}`; pending.current.add(key);
    const liked = wishlist.includes(slug);
    try {
      await api[liked ? 'delete' : 'put'](`/wishlist/${encodeURIComponent(slug)}`);
      setState(current => current.owner !== user.id ? current : { ...current, items: liked ? current.items.filter(s => s !== slug) : [...new Set([...current.items, slug])] });
      toast.success(liked ? 'Removed from your wishlist' : 'Saved to your wishlist');
    } catch (err) { toast.error(err.response?.data?.message || 'Your wishlist could not be updated.'); }
    finally { pending.current.delete(key); }
  };
  return <Context.Provider value={{ wishlist, toggle, isWishlisted: slug => wishlist.includes(slug), count: wishlist.length, loading, error: state.owner === user?.id ? state.error : '', retry: () => setRevision(n => n + 1) }}>{children}</Context.Provider>;
}
export const useWishlistContext = () => useContext(Context);
