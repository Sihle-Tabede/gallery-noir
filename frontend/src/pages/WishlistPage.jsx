import { Link } from 'react-router-dom';
import { getArtworks } from '../api/services';
import { ArtworkGrid } from '../components/artwork/ArtworkGrid';
import { PageHeader } from '../components/layout/PageHeader';
import { LoadingState } from '../components/ui/LoadingState';
import { Seo } from '../components/ui/Seo';
import { useWishlist } from '../context/WishlistContext';
import { useAsync } from '../hooks/useAsync';

export default function WishlistPage() {
  const { wishlist, loading, error, retry, toggle } = useWishlist();
  const { data: artworks, loading: loadingWorks } = useAsync(getArtworks, [], []);

  const saved = artworks.filter((artwork) => wishlist.includes(artwork.slug));
  const unavailable = loadingWorks ? [] : wishlist.filter((slug) => !artworks.some((artwork) => artwork.slug === slug));

  const content = () => {
    if (loading || loadingWorks) return <LoadingState message="Loading your selection…" />;
    if (error) {
      return (
        <div className="empty-state" role="alert">
          <p className="form-error">{error}</p>
          <button type="button" className="button button--outline" onClick={retry}>Retry</button>
        </div>
      );
    }
    if (!wishlist.length) {
      return (
        <div className="empty-state">
          <h2 className="h3">Your collection starts with a favourite.</h2>
          <p className="muted">Tap the heart on any artwork to save it here.</p>
          <Link className="button button--primary" to="/gallery">Discover the work</Link>
        </div>
      );
    }
    return (
      <>
        <ArtworkGrid artworks={saved} />
        {unavailable.map((slug) => (
          <p key={slug} className="meta">
            A saved work is no longer listed ({slug}).{' '}
            <button type="button" className="button button--ghost button--sm" onClick={() => toggle(slug)}>Remove</button>
          </p>
        ))}
      </>
    );
  };

  return (
    <>
      <Seo title="Saved works" noindex />
      <PageHeader eyebrow="Your wishlist" title="Saved works." description="A personal selection to return to, wherever you sign in.">
        <Link to="/account" className="link-arrow">Back to my account</Link>
      </PageHeader>
      <div className="container section--tight">{content()}</div>
    </>
  );
}
