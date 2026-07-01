import { useState } from 'react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { InquiryDialog } from '../../components/home/inquiry-dialog';
import { artworks } from '../../lib/data';
import styles from '../../styles/app/MarketplacePage.module.css';
import { WishlistButton } from '../../components/ui/wishlist-button';
import { ImageLightbox } from '../../components/ui/image-lightbox';

// Extract unique categories
const allCategories = ['All', ...new Set(artworks.map((a) => a.category))];
const availabilityOptions = ['All', 'available', 'sold'];

export default function MarketplacePage() {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const filteredArtworks = artworks.filter((art) => {
    const matchesCategory = categoryFilter === 'All' || art.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || art.status === statusFilter;
    return matchesCategory && matchesStatus;
  });

  const allImages = filteredArtworks.map((art) => art.image || '/placeholder.svg');

  // Open lightbox function
  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      <SEO
        title="Marketplace – Original Works for Sale"
        description="One-of-a-kind paintings and drawings available to collect directly from the artist's studio. Each piece includes a certificate of authenticity."
        url="https://gallery-noir.art/marketplace"
      />
      <PageHeader
        eyebrow="Marketplace"
        title="Original works for sale"
        description="One-of-a-kind paintings and drawings available to collect. Prices include a certificate of authenticity; shipping and framing quoted on inquiry."
      />

      <div className="container container--wide section">
        {/* Filter bar */}
        <div className={styles.marketplacePage__filterBar}>
          <div className={styles.marketplacePage__filterGroup}>
            <span className={styles.marketplacePage__filterLabel}>Category</span>
            {allCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={categoryFilter === cat}
                className={`${styles.marketplacePage__filterChip} ${
                  categoryFilter === cat ? styles.marketplacePage__filterChipActive : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className={styles.marketplacePage__filterGroup}>
            <span className={styles.marketplacePage__filterLabel}>Status</span>
            {availabilityOptions.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className={`${styles.marketplacePage__filterChip} ${
                  statusFilter === status ? styles.marketplacePage__filterChipActive : ''
                }`}
              >
                {status === 'All' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Artwork list */}
        <div className={styles.marketplacePage__list}>
          {filteredArtworks.length === 0 ? (
            <p className={styles.marketplacePage__empty}>No artworks match your filters.</p>
          ) : (
            filteredArtworks.map((art, index) => { 
              const isAvailable = art.status === 'available';
              return (
                <div
                  key={art.slug}
                  className={styles.marketplacePage__item}
                  onClick={() => openLightbox(index)} 
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openLightbox(index)} 
                >
                  <div 
                    className={`media-frame media-frame--portrait ${styles.marketplacePage__media}`} 
                    style={{ position: 'relative' }}
                  >
                    <img
                      src={art.image || '/placeholder.svg'}
                      alt={`${art.title}, ${art.medium}`}
                      className={`media-frame__image ${styles.marketplacePage__image}`}
                      loading="lazy"
                    />
                    <WishlistButton
                      slug={art.slug}
                      className={styles.wishlistOverlay}
                      size="small"
                    />
                  </div>

                  <div className={styles.marketplacePage__content}>
                    <div className={styles.marketplacePage__header}>
                      <h2 className={styles.marketplacePage__title}>{art.title}</h2>
                      <span
                        className={`${styles.statusPill} ${
                          isAvailable ? styles['statusPill--available'] : styles['statusPill--sold']
                        }`}
                      >
                        <span className={styles.statusDot} />
                        {isAvailable ? 'Available' : 'Sold'}
                      </span>
                    </div>
                    <p className={styles.marketplacePage__meta}>
                      {art.medium} · {art.dimensions} · {art.year}
                    </p>
                    <p className={styles.marketplacePage__description}>{art.description}</p>
                  </div>

                  <div className={styles.marketplacePage__actions}>
                    <span className={styles.marketplacePage__price}>{art.price}</span>
                    <InquiryDialog
                      itemTitle={art.title}
                      itemMeta={`${art.medium} · ${art.dimensions} · ${art.price}`}
                      triggerLabel={isAvailable ? 'Inquire to buy' : 'Join waitlist'}
                      triggerVariant={isAvailable ? 'default' : 'outline'}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* NEW – Image Lightbox */}
      <ImageLightbox
        images={allImages}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        initialIndex={lightboxIndex}
      />
    </>
  );
}