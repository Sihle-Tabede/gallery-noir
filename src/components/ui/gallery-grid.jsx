import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { InquiryDialog } from "../home/inquiry-dialog";
import { cn } from "../../lib/utils";
import styles from "../../styles/ui/GalleryGrid.module.css";
import { WishlistButton } from '../ui/wishlist-button';
import { StickyInquiryBar } from './sticky-inquiry-bar';
import { ImageLightbox } from './image-lightbox'; 

const filters = [
  { value: "all", label: "All work" },
  { value: "painting", label: "Paintings" },
  { value: "drawing", label: "Drawings" },
];

export function GalleryGrid({ artworks }) {
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(null);
  
  // NEW – Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const visible =
    filter === "all" ? artworks : artworks.filter((a) => a.category === filter);

  // NEW – Get all images from filtered artworks
  const allImages = visible.map((art) => art.image || '/placeholder.svg');

  // NEW – Open lightbox function
  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <div className="container container--wide section">
      <div className={styles.galleryToolbar}>
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
            className={cn(
              styles.filterChip,
              filter === f.value && styles.filterChipActive,
            )}
          >
            {f.label}
          </button>
        ))}

        {/* filter count */}
        <span className={styles.filterCount}>
          {visible.length} {visible.length === 1 ? "piece" : "pieces"}
        </span>
      </div>

      <div className={styles.galleryGrid}>
        {visible.map((art, index) => ( 
          <button
            key={art.slug}
            type="button"
            onClick={() => openLightbox(index)} // ✅ CHANGED from setActive
            className={styles.galleryCard}
          >
            <div className={styles.mediaFrame} style={{ position: 'relative' }}>
              <img
                src={art.image || "/placeholder.svg"}
                alt={`${art.title} — ${art.medium}, ${art.year}. ${art.description}`}
                className={styles.galleryCardImage}
              />
              {art.status === "sold" && (
                <span className={styles.badge}>Sold</span>
              )}
              <WishlistButton
                slug={art.slug}
                className={styles.wishlistOverlay}
                size="small"
              />
            </div>
            <div className={styles.cardBody}>
              <h2 className={styles.cardTitle}>{art.title}</h2>
              <span className={styles.cardPrice}>
                {art.price || "Price on request"}
              </span>
            </div>
            <p className={styles.cardMeta}>
              {art.medium} · {art.year}
            </p>
          </button>
        ))}
      </div>

      {/* MODAL – Keep the inquiry dialog modal */}
      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent
          className={cn(
            "dialog__panel--wide dialog__panel--flush",
            styles.dialogPanel,
          )}
        >
          {active && (
            <div className={styles.modalLayout}>
              <div
                className={cn(
                  "media-frame media-frame--portrait",
                  styles.modalMedia,
                )}
              >
                <img
                  src={active.image || "/placeholder.svg"}
                  alt={`${active.title} (${active.medium}, ${active.year})`}
                  className="media-frame__image"
                />
                <div className={styles.modalMediaCaption}>
                  <span className={styles.modalCaptionLabel}>Gallery view</span>
                  <span className={styles.modalCaptionText}>
                    {active.category}
                  </span>
                </div>
              </div>
              <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                  <p className={styles.modalEyebrow}>Selected work</p>
                  <DialogTitle className={styles.modalTitle}>
                    {active.title}
                  </DialogTitle>
                  <p className={styles.modalLead}>
                    {active.medium} · {active.dimensions} · {active.year}
                  </p>
                </div>

                <div className={styles.modalStats}>
                  <div className={styles.statCard}>
                    <span className={styles.statLabel}>Medium</span>
                    <span className={styles.statValue}>{active.medium}</span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statLabel}>Dimensions</span>
                    <span className={styles.statValue}>
                      {active.dimensions}
                    </span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statLabel}>Year</span>
                    <span className={styles.statValue}>{active.year}</span>
                  </div>
                  <div className={styles.statCard}>
                    <span className={styles.statLabel}>Category</span>
                    <span className={styles.statValue}>{active.category}</span>
                  </div>
                </div>

                <p className={styles.modalDescription}>{active.description}</p>

                <div className={styles.modalFooter}>
                  <div className={styles.modalActions}>
                    <div className={styles.purchaseBlock}>
                      <p className={styles.modalPrice}>
                        {active.price || "Price on request"}
                      </p>
                      <p className={styles.modalStatus}>
                        {active.status === "available"
                          ? "Available — original"
                          : "Sold — prints may be available"}
                      </p>
                    </div>
                    <InquiryDialog
                      itemTitle={active.title}
                      itemMeta={`${active.medium} · ${active.dimensions} · ${active.price}`}
                      triggerLabel={
                        active.status === "available"
                          ? "Inquire to buy"
                          : "Ask about prints"
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* StickyInquiryBar */}
          {active && (
            <StickyInquiryBar 
              item={active} 
              triggerLabel={active.status === 'available' ? 'Inquire to buy' : 'Ask about prints'} 
            />
          )}
        </DialogContent>
      </Dialog>

      {/* NEW – Image Lightbox */}
      <ImageLightbox
        images={allImages}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        initialIndex={lightboxIndex}
      />
    </div>
  );
}