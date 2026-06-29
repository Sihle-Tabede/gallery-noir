import { useState } from 'react';
import { X } from 'lucide-react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { InquiryDialog } from '../../components/home/inquiry-dialog';
import { artworks } from '../../lib/data';
import styles from '../../styles/app/MarketplacePage.module.css';
import { WishlistButton } from '../../components/ui/wishlist-button';
import { StickyInquiryBar } from '../../components/ui/sticky-inquiry-bar'; // ✅ Added import

// Extract unique categories
const allCategories = ['All', ...new Set(artworks.map((a) => a.category))];
const availabilityOptions = ['All', 'available', 'sold'];

export default function MarketplacePage() {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedArt, setSelectedArt] = useState(null);

  const filteredArtworks = artworks.filter((art) => {
    const matchesCategory = categoryFilter === 'All' || art.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || art.status === statusFilter;
    return matchesCategory && matchesStatus;
  });

  const openModal = (art) => setSelectedArt(art);
  const closeModal = () => setSelectedArt(null);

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
            filteredArtworks.map((art) => {
              const isAvailable = art.status === 'available';
              return (
                <div
                  key={art.slug}
                  className={styles.marketplacePage__item}
                  onClick={() => openModal(art)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openModal(art)}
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

      {/* Modal – exactly as pasted from featured-work.jsx */}
      {selectedArt && (
        <>
          <div
            className="dialog__overlay"
            onClick={closeModal}
            style={{ zIndex: 100 }}
          />
          <div className="dialog__panel dialog__panel--wide" style={{ zIndex: 101 }}>
            <button
              className="button button--icon dialog__close"
              onClick={closeModal}
              aria-label="Close modal"
            >
              <X className="icon" />
            </button>

            <div className="gallery-modal__layout">
              <div className="gallery-modal__media">
                <img
                  src={selectedArt.image || '/placeholder.svg'}
                  alt={selectedArt.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </div>
              <div className="gallery-modal__content">
                <h3
                  className="gallery-card__title"
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.5rem',
                    fontWeight: 600,
                  }}
                >
                  {selectedArt.title}
                </h3>
                <p className="gallery-card__meta" style={{ margin: '0.25rem 0' }}>
                  {selectedArt.medium} · {selectedArt.year}
                </p>
                <p
                  className="gallery-card__meta"
                  style={{ textTransform: 'capitalize', margin: '0.25rem 0' }}
                >
                  {selectedArt.category}
                </p>
                {selectedArt.description && (
                  <p
                    style={{
                      marginTop: '0.75rem',
                      lineHeight: 1.6,
                      color: 'var(--muted-foreground)',
                    }}
                  >
                    {selectedArt.description}
                  </p>
                )}
                <div className="gallery-modal__footer">
                  <span className="gallery-modal__status">Status: Available</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ✅ StickyInquiryBar rendered here */}
      {selectedArt && (
        <StickyInquiryBar 
          item={selectedArt} 
          triggerLabel={selectedArt.status === 'available' ? 'Inquire to buy' : 'Ask about prints'} 
        />
      )}
    </>
  );
}