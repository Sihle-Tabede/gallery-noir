import { useState, useEffect } from 'react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { InquiryDialog } from '../../components/home/inquiry-dialog';
import { getArtworks } from '../../api/services';
import styles from '../../styles/app/MarketplacePage.module.css';
import { WishlistButton } from '../../components/ui/wishlist-button';
import { ImageLightbox } from '../../components/ui/image-lightbox';
import { LoadingSpinner } from '../../components/ui/loading-spinner';

export default function MarketplacePage() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [allCategories, setAllCategories] = useState(['All']);

  useEffect(() => {
    const fetchArtworks = async () => {
      try {
        const data = await getArtworks();
        setArtworks(data);
        const categories = ['All', ...new Set(data.map((a) => a.category))];
        setAllCategories(categories);
      } finally {
        setLoading(false);
      }
    };
    fetchArtworks();
  }, []);

  const filteredArtworks = artworks.filter((art) => {
    const matchesCategory = categoryFilter === 'All' || art.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || 
      art.status === statusFilter;
    return matchesCategory && matchesStatus;
  });

  const allImages = filteredArtworks.map((art) => art.image);

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  if (loading) {
    return (
      <div className={styles.marketplacePage__state}>
        <LoadingSpinner message="Preparing available works…" />
      </div>
    );
  }

  return (
    <>
      <SEO
        title="Available original works"
        description="One-of-a-kind paintings and drawings available to collect directly from the artist's studio. Each piece includes a certificate of authenticity."
        url="https://gallery-noir.art/marketplace"
      />
      <PageHeader
        eyebrow="Marketplace"
        title="Available original works"
        description="One-of-a-kind paintings and drawings ready to collect. Every original includes a signed certificate of authenticity; delivery and framing are quoted personally."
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
                {cat === 'All' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
          <div className={styles.marketplacePage__filterGroup}>
            <span className={styles.marketplacePage__filterLabel}>Status</span>
            {['All', 'available', 'sold'].map((status) => (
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
              const isAvailable = art.is_available !== undefined ? art.is_available : true;
              return (
                <article
                  key={art.slug}
                  className={styles.marketplacePage__item}
                >
                  <div className={`media-frame media-frame--portrait ${styles.marketplacePage__media}`}>
                    <button
                      type="button"
                      className={styles.marketplacePage__imageButton}
                      onClick={() => openLightbox(index)}
                      aria-label={`View ${art.title} full screen`}
                    >
                      <img
                        src={art.image}
                        alt={`${art.title}, ${art.medium}`}
                        className={`media-frame__image ${styles.marketplacePage__image}`}
                        loading="lazy"
                      />
                    </button>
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
                      {art.medium} · {art.year}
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
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Image Lightbox */}
      <ImageLightbox
        images={allImages}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        initialIndex={lightboxIndex}
      />
    </>
  );
}
