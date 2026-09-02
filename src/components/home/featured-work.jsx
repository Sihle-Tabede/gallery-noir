import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getFeaturedArtworks } from '../../api/services';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
import { InquiryDialog } from './inquiry-dialog';
import { LoadingSpinner } from '../ui/loading-spinner';
import { WishlistButton } from '../ui/wishlist-button';
import styles from '../../styles/home/FeaturedWork.module.css';

const ITEMS_PER_PAGE = 4;

export function FeaturedWork() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedArt, setSelectedArt] = useState(null);

  useEffect(() => {
    let active = true;

    getFeaturedArtworks(12)
      .then((items) => active && setArtworks(items))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(artworks.length / ITEMS_PER_PAGE));
  const currentItems = artworks.slice(
    currentPage * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE + ITEMS_PER_PAGE,
  );

  return (
    <>
      <section className="section--divider">
        <div className={`container container--wide section--lg ${styles.featureSection}`}>
          <div className={styles.featureHeader}>
            <div>
              <p className="eyebrow">Selected work</p>
              <h2 className="feature-section__title">Recent paintings &amp; drawings</h2>
            </div>
            <Link to="/gallery" className={styles.featureLink}>
              View the full archive
              <ArrowUpRight className="icon icon--sm" />
            </Link>
          </div>

          {loading ? (
            <div className={styles.loadingState}>
              <LoadingSpinner message="Preparing the collection…" />
            </div>
          ) : (
            <div className={styles.featureGrid}>
              {currentItems.map((art, index) => (
                <article key={art.slug} className={styles.featureCard}>
                  <div className={styles.featureMedia}>
                    <button
                      type="button"
                      className={styles.featureImageButton}
                      onClick={() => setSelectedArt(art)}
                      aria-label={`View details for ${art.title}`}
                    >
                      <img
                        src={art.image}
                        alt={`${art.title}, ${art.medium}, ${art.year}`}
                        className={styles.featureCard__image}
                        loading={index < 4 ? 'eager' : 'lazy'}
                      />
                    </button>
                    <span className={styles.featureNumber}>{String(index + 1 + currentPage * ITEMS_PER_PAGE).padStart(2, '0')}</span>
                    <WishlistButton slug={art.slug} className={styles.wishlistOverlay} size="small" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedArt(art)}
                    className={styles.featureDetails}
                  >
                    <span>
                      <span className={styles.featureCard__title}>{art.title}</span>
                      <span className={styles.featureCard__meta}>{art.medium} · {art.year}</span>
                    </span>
                    <span className={styles.featureCard__price}>{art.price}</span>
                  </button>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <span>{String(currentPage + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}</span>
              <div className={styles.paginationActions}>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(0, page - 1))}
                  disabled={currentPage === 0}
                  aria-label="Previous artworks"
                  className="button button--icon button--outline"
                >
                  <ChevronLeft className="icon icon--md" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages - 1, page + 1))}
                  disabled={currentPage === totalPages - 1}
                  aria-label="Next artworks"
                  className="button button--icon button--outline"
                >
                  <ChevronRight className="icon icon--md" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Dialog open={Boolean(selectedArt)} onOpenChange={(open) => !open && setSelectedArt(null)}>
        <DialogContent className="dialog__panel--wide dialog__panel--flush">
          {selectedArt && (
            <div className="gallery-modal__layout">
              <div className="gallery-modal__media">
                <img src={selectedArt.image} alt={`${selectedArt.title}, ${selectedArt.medium}`} />
              </div>
              <div className="gallery-modal__content">
                <p className="gallery-modal__eyebrow">Selected work · {selectedArt.year}</p>
                <DialogTitle className="gallery-modal__title">{selectedArt.title}</DialogTitle>
                <p className="gallery-modal__meta">{selectedArt.medium} · {selectedArt.dimensions}</p>
                <p className="gallery-modal__description">{selectedArt.description}</p>
                <div className="gallery-modal__footer">
                  <div>
                    <div className="gallery-modal__price">{selectedArt.price}</div>
                    <div className="gallery-modal__status">{selectedArt.status}</div>
                  </div>
                  <InquiryDialog
                    itemTitle={selectedArt.title}
                    itemMeta={`${selectedArt.medium} · ${selectedArt.dimensions} · ${selectedArt.price}`}
                    triggerLabel={selectedArt.status === 'available' ? 'Inquire to collect' : 'Ask about editions'}
                    triggerVariant={selectedArt.status === 'available' ? 'default' : 'outline'}
                  />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
