import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FeaturedWork } from '../../components/home/featured-work';
import { Hero } from '../../components/home/hero';
import { MerchPreview } from '../../components/home/merch-preview';
import { VisionStrip } from '../../components/home/vision-strip';
import { SEO } from '../../components/ui/seo';
import { artworks } from '../../lib/data';
import styles from '../../styles/home/HomePage.module.css';

const VirtualGallery = lazy(() =>
  import('../../components/ui/virtual-gallery').then((module) => ({ default: module.VirtualGallery })),
);

export default function HomePage() {
  const [showVirtualGallery, setShowVirtualGallery] = useState(false);

  return (
    <>
      <SEO />
      <Hero />
      <FeaturedWork />
      <VisionStrip />
      <MerchPreview />

      <section className={styles.virtualSection}>
        <div className={`container container--wide ${styles.virtualInner}`}>
          <div>
            <p className="eyebrow">Digital viewing room</p>
            <h2 className={styles.virtualTitle}>Walk through the collection.</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowVirtualGallery(true)}
            className="button button--outline button--lg"
          >
            <Palette className="icon icon--sm" />
            Open virtual gallery
          </button>
        </div>
      </section>

      <section className={styles.contactCta}>
        <div className={`container container--wide ${styles.contactCtaInner}`}>
          <div>
            <p className={styles.contactCtaEyebrow}>Private commissions · Collector support</p>
            <h2>Looking for an original with a story of its own?</h2>
          </div>
          <Link to="/contact" className={styles.contactCtaLink}>
            Start a conversation
            <ArrowUpRight className="icon" />
          </Link>
        </div>
      </section>

      {showVirtualGallery && (
        <Suspense fallback={<div className={styles.virtualLoading} role="status">Preparing the viewing room…</div>}>
          <VirtualGallery artworks={artworks} onClose={() => setShowVirtualGallery(false)} />
        </Suspense>
      )}
    </>
  );
}
