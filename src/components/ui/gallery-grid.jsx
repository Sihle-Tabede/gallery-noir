import { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from './dialog';
import { InquiryDialog } from '../home/inquiry-dialog';
import { WishlistButton } from './wishlist-button';
import { ImageLightbox } from './image-lightbox';
import { cn } from '../../lib/utils';
import { toMediaUrl } from '../../api/client';
import styles from '../../styles/ui/GalleryGrid.module.css';

const filters = [
  { value: 'all', label: 'All work' },
  { value: 'painting', label: 'Paintings' },
  { value: 'drawing', label: 'Drawings' },
];

export function GalleryGrid({ artworks }) {
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const visible = useMemo(
    () => filter === 'all' ? artworks : artworks.filter((artwork) => artwork.category === filter),
    [artworks, filter],
  );

  const openLightbox = (artwork) => {
    const index = visible.findIndex((item) => item.slug === artwork.slug);
    setLightboxIndex(Math.max(index, 0));
    setLightboxOpen(true);
  };

  return (
    <div className={styles.galleryCollection}>
      <div className={styles.galleryToolbar}>
        <div className={styles.filterGroup} aria-label="Filter gallery by medium">
          {filters.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              aria-pressed={filter === option.value}
              className={cn(styles.filterChip, filter === option.value && styles.filterChipActive)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <span className={styles.filterCount}>{visible.length} {visible.length === 1 ? 'piece' : 'pieces'}</span>
      </div>

      <div className={styles.galleryGrid}>
        {visible.map((artwork, index) => (
          <article key={artwork.slug} className={styles.galleryCard}>
            <div className={styles.mediaFrame}>
              <button
                type="button"
                onClick={() => setActive(artwork)}
                className={styles.galleryImageButton}
                aria-label={`View details for ${artwork.title}`}
              >
                <img
                  src={toMediaUrl(artwork.image)}
                  alt={`${artwork.title} — ${artwork.medium}, ${artwork.year}`}
                  className={styles.galleryCardImage}
                  loading="lazy"
                />
              </button>
              <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
              {artwork.status === 'sold' && <span className={styles.badge}>Collected</span>}
              <WishlistButton slug={artwork.slug} className={styles.wishlistOverlay} size="small" />
            </div>

            <button type="button" onClick={() => setActive(artwork)} className={styles.cardBody}>
              <span>
                <span className={styles.cardTitle}>{artwork.title}</span>
                <span className={styles.cardMeta}>{artwork.medium} · {artwork.year}</span>
              </span>
              <span className={styles.cardPrice}>{artwork.price}</span>
            </button>
          </article>
        ))}
      </div>

      <Dialog open={Boolean(active)} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent className={cn('dialog__panel--wide dialog__panel--flush', styles.dialogPanel)}>
          {active && (
            <div className={styles.modalLayout}>
              <button type="button" className={styles.modalMedia} onClick={() => openLightbox(active)}>
                <img src={toMediaUrl(active.image)} alt={`${active.title}, ${active.medium}`} />
                <span>View full screen</span>
              </button>

              <div className={styles.modalContent}>
                <div>
                  <p className="eyebrow">Selected work · {active.year}</p>
                  <DialogTitle className={styles.modalTitle}>{active.title}</DialogTitle>
                  <p className={styles.modalLead}>{active.medium} · {active.dimensions}</p>
                </div>

                <dl className={styles.modalStats}>
                  <div><dt>Medium</dt><dd>{active.medium}</dd></div>
                  <div><dt>Dimensions</dt><dd>{active.dimensions}</dd></div>
                  <div><dt>Year</dt><dd>{active.year}</dd></div>
                  <div><dt>Status</dt><dd>{active.status === 'available' ? 'Available' : 'Private collection'}</dd></div>
                </dl>

                <p className={styles.modalDescription}>{active.description}</p>

                <div className={styles.modalFooter}>
                  <div>
                    <p className={styles.modalPrice}>{active.price}</p>
                    <p className={styles.modalStatus}>{active.status === 'available' ? 'Original available' : 'Ask about editions'}</p>
                  </div>
                  <InquiryDialog
                    itemTitle={active.title}
                    itemMeta={`${active.medium} · ${active.dimensions} · ${active.price}`}
                    triggerLabel={active.status === 'available' ? 'Inquire to collect' : 'Ask about editions'}
                    triggerVariant={active.status === 'available' ? 'default' : 'outline'}
                  />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ImageLightbox
        images={visible.map((artwork) => toMediaUrl(artwork.image))}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        initialIndex={lightboxIndex}
      />
    </div>
  );
}
