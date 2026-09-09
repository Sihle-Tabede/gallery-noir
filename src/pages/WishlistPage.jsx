import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getArtworks } from '../api/services';
import { useWishlist } from '../hooks/useWishlist';
import { GalleryGrid } from '../components/ui/gallery-grid';
export default function WishlistPage() {
  const { wishlist, loading, error, retry, toggle } = useWishlist();
  const [works, setWorks] = useState(null);
  useEffect(() => { let active = true; getArtworks().then(data => { if (active) setWorks(data); }); return () => { active = false; }; }, []);
  const selected = (works || []).filter(w => wishlist.includes(w.slug));
  const missing = works ? wishlist.filter(slug => !works.some(w => w.slug === slug)) : [];
  return <section className="container container--wide section--lg"><p className="eyebrow">Your collection, in the making</p><h1 className="page-title">Saved works.</h1>
    <p className="section-lead">A personal selection to return to, wherever you sign in.</p><p><Link to="/account">My account</Link> · <Link to="/gallery">Explore the gallery</Link></p>
    {loading || !works ? <p role="status">Loading your selection…</p> : error ? <div role="alert"><p>{error}</p><button className="button button--outline" onClick={retry}>Retry</button></div> : <>
      {!wishlist.length ? <div className="empty-state"><h2>Your collection starts with a favourite.</h2><p>Tap the heart on any artwork to save it here.</p><Link className="button button--default" to="/gallery">Discover the work</Link></div> : <GalleryGrid artworks={selected} />}
      {missing.map(slug => <p key={slug}>This saved work is currently unavailable: {slug}. <button className="button button--outline" onClick={() => toggle(slug)}>Remove</button></p>)}
    </>}
  </section>;
}
