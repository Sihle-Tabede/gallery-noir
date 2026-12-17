import { useState } from 'react';
import { getArtworks } from '../api/services';
import { InquiryDialog } from '../components/artwork/InquiryDialog';
import { WishlistButton } from '../components/artwork/WishlistButton';
import { PageHeader } from '../components/layout/PageHeader';
import { STATUS_LABELS } from '../config/site';
import { FilterChips } from '../components/ui/FilterChips';
import { ImageLightbox } from '../components/ui/ImageLightbox';
import { LoadingState } from '../components/ui/LoadingState';
import { Seo } from '../components/ui/Seo';
import { Toolbar } from '../components/ui/Toolbar';
import { useArtworkFilters } from '../hooks/useArtworkFilters';
import { useAsync } from '../hooks/useAsync';
import { padIndex, pluralize } from '../lib/format';
import styles from './MarketplacePage.module.css';

const assurances = [
  ['Certificate', 'Every original is signed and issued with a certificate of authenticity.'],
  ['Delivery', 'Framing and insured delivery are quoted personally for your location.'],
  ['Direct', 'You correspond with the artist’s studio from first question to arrival.'],
];

export default function MarketplacePage() {
  const { data: artworks, loading } = useAsync(getArtworks, [], []);
  const filters = useArtworkFilters(artworks, { defaultStatus: 'available' });
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const works = filters.filtered;

  return (
    <>
      <Seo
        title="Available original works"
        description="One-of-a-kind paintings and drawings available to collect directly from the artist's studio. Each piece includes a certificate of authenticity."
      />
      <PageHeader
        eyebrow="Available works"
        title="Originals, ready to collect"
        description="One-of-a-kind paintings and drawings, available directly from the studio."
      />

      <section className={styles.assurances} aria-label="Collecting with Gallery Noir">
        <dl className={`container ${styles.assuranceList}`}>
          {assurances.map(([term, detail]) => (
            <div key={term}>
              <dt className="label">{term}</dt>
              <dd className="meta">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Toolbar count={loading ? null : pluralize(works.length, 'work')}>
        <FilterChips {...filters.status} />
        <FilterChips {...filters.medium} />
      </Toolbar>

      <div className="container section--tight">
        {loading && <LoadingState message="Preparing available works…" />}
        {!loading && !works.length && (
          <div className="empty-state">
            <p className="muted">No works match these filters.</p>
            <button type="button" className="button button--outline button--sm" onClick={filters.reset}>Clear filters</button>
          </div>
        )}

        <ol className={styles.list}>
          {works.map((artwork, index) => {
            const available = artwork.status === 'available';
            return (
              <li key={artwork.slug} className={styles.item}>
                <span className={styles.index}>{padIndex(index + 1)}</span>
                <button
                  type="button"
                  className={`${styles.media} zoom-on-hover`}
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`View ${artwork.title} full screen`}
                >
                  <span className="frame frame--portrait">
                    <img src={artwork.image} alt={`${artwork.title}, ${artwork.medium}`} loading="lazy" decoding="async" />
                  </span>
                </button>

                <div className={styles.body}>
                  <span className={`badge ${available ? 'badge--available' : ''}`}>
                    {available ? STATUS_LABELS.available : STATUS_LABELS.sold}
                  </span>
                  <h2 className="h3">{artwork.title}</h2>
                  <p className="meta">{[artwork.medium, artwork.dimensions, artwork.year].filter(Boolean).join(' · ')}</p>
                  {artwork.description && <p className={`muted ${styles.description}`}>{artwork.description}</p>}
                </div>

                <div className={styles.purchase}>
                  {available && <p className={styles.price}>{artwork.price}</p>}
                  <div className={styles.actions}>
                    <InquiryDialog
                      itemTitle={artwork.title}
                      itemMeta={[artwork.medium, artwork.dimensions, available && artwork.price].filter(Boolean).join(' · ')}
                      triggerLabel={available ? 'Inquire to collect' : 'Join the waitlist'}
                      variant={available ? 'primary' : 'outline'}
                    />
                    <WishlistButton slug={artwork.slug} title={artwork.title} variant="inline" />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <ImageLightbox
        slides={works.map((artwork) => ({ src: artwork.image, alt: artwork.title }))}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
