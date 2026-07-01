import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { products } from '../../lib/data';
import styles from '../../styles/home/MerchPreview.module.css';

export function MerchPreview() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 3;

  const totalPages = Math.ceil(products.length / itemsPerPage);

  const openModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isModalOpen]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === totalPages - 1 ? 0 : prev + 1));
  };

  // Show all products if fewer than 3, else slice 3 per page
  const visibleProducts = products.slice(
    currentIndex * itemsPerPage,
    currentIndex * itemsPerPage + itemsPerPage
  );

  return (
    <>
      <section className={`section section--divider ${styles.merchPreview}`}>
        <div className="container container--wide section--lg">
          <div className={styles.merchHeader}>
            <div>
              <p className="eyebrow">Wear the work</p>
              <h2 className="feature-section__title">Limited-run merch</h2>
            </div>
            <Link to="/shop" className={styles.merchLink}>
              Shop all
              <ArrowUpRight className="icon icon--sm" />
            </Link>
          </div>

          {/* Carousel */}
          <div className={styles.carouselWrapper}>
            <button
              className={`${styles.carouselButton} ${styles.carouselButtonLeft}`}
              onClick={goToPrev}
              aria-label="Previous products"
              disabled={products.length <= itemsPerPage}
            >
              <ChevronLeft size={28} />
            </button>

            <div className={styles.carouselContainer}>
              <div
                className={styles.carouselTrack}
                style={{
                  transform: `translateX(-${currentIndex * 100}%)`,
                }}
              >
                {visibleProducts.map((product) => (
                  <div
                    key={product.slug}
                    className={styles.merchCard}
                    onClick={() => openModal(product)}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${product.name}`}
                    title={`View ${product.name}`}
                    onKeyDown={(e) => e.key === 'Enter' && openModal(product)}
                  >
                    <div className="media-frame media-frame--square">
                      <img
                        src={product.image || '/placeholder.svg'}
                        alt={`${product.name} — ${product.type}. ${product.description}`}
                        className={`media-frame__image ${styles.merchCard__image}`}
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.merchCard__details}>
                      <p className={styles.merchCard__title}>{product.name}</p>
                      <p className={styles.merchCard__price}>{product.price}</p>
                    </div>
                    <p className={styles.merchCard__type}>{product.type}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              className={`${styles.carouselButton} ${styles.carouselButtonRight}`}
              onClick={goToNext}
              aria-label="Next products"
              disabled={products.length <= itemsPerPage}
            >
              <ChevronRight size={28} />
            </button>
          </div>

          {/* Dots */}
          {totalPages > 1 && (
            <div className={styles.carouselDots}>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  className={`${styles.dot} ${idx === currentIndex ? styles.dotActive : ''}`}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to page ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modal (unchanged) */}
      {isModalOpen && selectedProduct && (
        <div
          className={styles.dialogOverlay}
          onClick={closeModal}
          onKeyDown={handleKeyDown}
          role="presentation"
        >
          <div
            className={styles.dialogPanel}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <button
              className={styles.dialogClose}
              onClick={closeModal}
              aria-label="Close modal"
            >
              <X size={24} />
            </button>
            <div className={styles.modalLayout}>
              <div className={styles.modalMedia}>
                <img
                  src={selectedProduct.image || '/placeholder.svg'}
                  alt={`${selectedProduct.name} — ${selectedProduct.type}. ${selectedProduct.description}`}
                />
              </div>
              <div className={styles.modalContent}>
                <h2 id="modal-title" className={styles.modalTitle}>
                  {selectedProduct.name}
                </h2>
                <p className={styles.modalPrice}>{selectedProduct.price}</p>
                <p className={styles.modalCategory}>{selectedProduct.type}</p>
                <p className={styles.modalDescription}>
                  {selectedProduct.description ||
                    'A stunning piece from the limited collection. Each item is made with care and intention.'}
                </p>
                {selectedProduct.material && (
                  <p className={styles.modalMaterial}>
                    <strong>Material:</strong> {selectedProduct.material}
                  </p>
                )}
                {selectedProduct.size && (
                  <p className={styles.modalSize}>
                    <strong>Size:</strong> {selectedProduct.size}
                  </p>
                )}
                <div className={styles.modalFooter}>
                  <span className={styles.modalStatus}>
                    {selectedProduct.inStock ? 'In stock' : 'Sold out'}
                  </span>
                  <Link
                    to={`/shop/${selectedProduct.slug}`}
                    className={styles.modalShopLink}
                  >
                    View full details →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}