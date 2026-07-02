import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { getFeaturedArtworks } from "../../api/services"; // ✅ Added
import styles from "../../styles/home/FeaturedWork.module.css";
import { WishlistButton } from "../ui/wishlist-button";
import { LoadingSpinner } from "../ui/loading-spinner";

export function FeaturedWork() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const itemsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedArt, setSelectedArt] = useState(null);

  // ✅ Fetch featured artworks from API
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await getFeaturedArtworks(12); // Fetch 12, we'll paginate
        setArtworks(data);
      } catch (err) {
        console.error('Featured fetch error:', err);
        setError('Failed to load featured works');
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const totalItems = artworks.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = currentPage * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const currentItems = artworks.slice(startIndex, endIndex);

  const goToPrev = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 0));
  };

  const goToNext = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages - 1));
  };

  const openModal = (art) => setSelectedArt(art);
  const closeModal = () => setSelectedArt(null);

  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage === totalPages - 1;
  const showNav = totalPages > 1 && !loading;

  if (loading) {
    return (
      <section className="section section--divider feature-section">
        <div className="container container--wide section--lg" style={{ textAlign: 'center' }}>
          <LoadingSpinner message="Loading featured work..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section section--divider feature-section">
        <div className="container container--wide section--lg" style={{ textAlign: 'center' }}>
          <p className="error-message">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="section section--divider feature-section">
        <div className="container container--wide section--lg">
          {/* Header */}
          <div className={styles.featureHeader}>
            <div>
              <p className="eyebrow">Selected work</p>
              <h2 className="feature-section__title">
                Recent paintings &amp; drawings
              </h2>
            </div>
            <Link to="/gallery" className={styles.featureLink}>
              See all work
              <ArrowUpRight className="icon icon--sm" />
            </Link>
          </div>

          {/* Grid */}
          <div className={styles.featureGrid}>
            {currentItems.map((art) => (
              <button
                key={art.id || art.slug}
                onClick={() => openModal(art)}
                className={styles.featureCard}
              >
                <div
                  className="media-frame media-frame--portrait"
                  style={{ position: "relative" }}
                >
                  <img
                    src={art.image_url || "/placeholder.svg"}
                    alt={`${art.title} — ${art.category || 'Artwork'}. ${art.description}`}
                    className={`media-frame__image ${styles.featureCard__image}`}
                  />
                  <WishlistButton
                    slug={art.id || art.slug}
                    className={styles.wishlistOverlay}
                    size="small"
                  />
                </div>
                <div
                  className="stack stack--xs"
                  style={{ marginTop: "0.85rem" }}
                >
                  <p className={styles.featureCard__title}>{art.title}</p>
                  <p className={styles.featureCard__meta}>
                    {art.category || 'Artwork'} · {art.year || '2026'}
                  </p>
                </div>
                <p
                  className={styles.featureCard__meta}
                  style={{ textTransform: "capitalize", marginTop: "0.35rem" }}
                >
                  ${art.price}
                </p>
              </button>
            ))}
          </div>

          {/* Centered Navigation */}
          {showNav && (
            <div className={styles.navContainer}>
              <button
                onClick={goToPrev}
                disabled={isFirstPage}
                aria-label="Previous artworks"
                className="button button--icon button--outline"
              >
                <ChevronLeft className="icon icon--md" />
              </button>
              <button
                onClick={goToNext}
                disabled={isLastPage}
                aria-label="Next artworks"
                className="button button--icon button--outline"
              >
                <ChevronRight className="icon icon--md" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Modal – using your existing global dialog/gallery classes */}
      {selectedArt && (
        <>
          <div
            className="dialog__overlay"
            onClick={closeModal}
            style={{ zIndex: 100 }}
          />
          <div
            className="dialog__panel dialog__panel--wide"
            style={{ zIndex: 101 }}
          >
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
                  src={selectedArt.image_url || "/placeholder.svg"}
                  alt={`${selectedArt.title} — ${selectedArt.category || 'Artwork'}. ${selectedArt.description}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </div>
              <div className="gallery-modal__content">
                <h3
                  className="gallery-card__title"
                  style={{
                    margin: 0,
                    fontFamily: "var(--font-heading)",
                    fontSize: "1.5rem",
                    fontWeight: 600,
                  }}
                >
                  {selectedArt.title}
                </h3>
                <p
                  className="gallery-card__meta"
                  style={{ margin: "0.25rem 0" }}
                >
                  {selectedArt.category || 'Artwork'} · {selectedArt.year || '2026'}
                </p>
                <p
                  className="gallery-card__meta"
                  style={{ textTransform: "capitalize", margin: "0.25rem 0" }}
                >
                  ${selectedArt.price}
                </p>
                {selectedArt.description && (
                  <p
                    style={{
                      marginTop: "0.75rem",
                      lineHeight: 1.6,
                      color: "var(--muted-foreground)",
                    }}
                  >
                    {selectedArt.description}
                  </p>
                )}
                <div className="gallery-modal__footer">
                  <span className="gallery-modal__status">
                    Status: {selectedArt.is_available !== false ? 'Available' : 'Sold'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}