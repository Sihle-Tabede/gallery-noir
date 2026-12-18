import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuBox } from 'react-icons/lu';
import { getArtworks } from '../api/services';
import { EditionsPreview } from '../components/home/EditionsPreview';
import { FeaturedWorks } from '../components/home/FeaturedWorks';
import { Hero } from '../components/home/Hero';
import { Vision } from '../components/home/Vision';
import { LoadingState } from '../components/ui/LoadingState';
import { Seo } from '../components/ui/Seo';
import { useAsync } from '../hooks/useAsync';
import styles from './HomePage.module.css';

const VirtualGallery = lazy(() =>
  import('../components/artwork/VirtualGallery').then((module) => ({ default: module.VirtualGallery })),
);

function ViewingRoom({ onClose }) {
  const { data: artworks, loading } = useAsync(getArtworks, [], []);
  if (loading) return <div className={`tone-deep ${styles.roomLoading}`}><LoadingState message="Preparing the viewing room…" /></div>;
  return <VirtualGallery artworks={artworks} onClose={onClose} />;
}

export default function HomePage() {
  const [roomOpen, setRoomOpen] = useState(false);

  return (
    <>
      <Seo />
      <Hero />
      <FeaturedWorks />
      <Vision />
      <EditionsPreview />

      <section className="section section--bordered">
        <div className={`container ${styles.invitations}`}>
          <article className={styles.invitation}>
            <p className="eyebrow">Digital viewing room</p>
            <h2 className="h3">Walk through the collection in 3D.</h2>
            <p className="muted">An immersive wall of recent work, best viewed on a larger screen.</p>
            <button type="button" className="button button--outline" onClick={() => setRoomOpen(true)}>
              <LuBox className="icon icon--sm" aria-hidden="true" /> Open the viewing room
            </button>
          </article>
          <article className={styles.invitation}>
            <p className="eyebrow">Commissions & collector support</p>
            <h2 className="h3">Looking for an original with a story of its own?</h2>
            <p className="muted">A limited number of commissions are accepted each year.</p>
            <Link to="/contact" className="button button--primary">
              Start a conversation <LuArrowRight className="icon icon--sm" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      {roomOpen && (
        <Suspense fallback={<div className={`tone-deep ${styles.roomLoading}`}><LoadingState message="Preparing the viewing room…" /></div>}>
          <ViewingRoom onClose={() => setRoomOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
