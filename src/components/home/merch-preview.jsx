import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProducts } from '../../api/services'; // ✅ Added
import styles from '../../styles/home/MerchPreview.module.css';
import { LoadingSpinner } from '../ui/loading-spinner';

export function MerchPreview() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 3;

  // ✅ Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data.slice(0, 6)); // Show first 6 products
      } catch (err) {
        console.error('Merch fetch error:', err);
        setError('Failed to load merch');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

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

  const visibleProducts = products.slice(
    currentIndex * itemsPerPage,
    currentIndex * itemsPerPage + itemsPerPage
  );

  if (loading) {
    return (
      <section className={`section section--divider ${styles.merchPreview}`}>
        <div className="container container--wide section--lg" style={{ textAlign: 'center' }}>
          <LoadingSpinner message="Loading merch..." />
        </div>
      </section>
    );
  }

  if (error || products.length === 0) {
    return null; // Or show a message
  }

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
                    key={product.id}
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
                        src={product.image_url || '/placeholder.svg'}
                        alt={`${product.name} — ${product.category || 'Product'}. ${product.description}`}
                        className={`media-frame__image ${styles.merchCard__image}`}
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.merchCard__details}>
                      <p className={styles.merchCard__title}>{product.name}</p>
                      <p className={styles.merchCard__price}>${product.price}</p>
                    </div>
                    <p className={styles.merchCard__type}>{product.category || 'Product'}</p>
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

      {/* Modal */}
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
                  src={selectedProduct.image_url || '/placeholder.svg'}
                  alt={`${selectedProduct.name} — ${selectedProduct.category || 'Product'}. ${selectedProduct.description}`}
                />
              </div>
              <div className={styles.modalContent}>
                <h2 id="modal-title" className={styles.modalTitle}>
                  {selectedProduct.name}
                </h2>
                <p className={styles.modalPrice}>${selectedProduct.price}</p>
                <p className={styles.modalCategory}>{selectedProduct.category || 'Product'}</p>
                <p className={styles.modalDescription}>
                  {selectedProduct.description ||
                    'A stunning piece from the limited collection. Each item is made with care and intention.'}
                </p>
                <div className={styles.modalFooter}>
                  <span className={styles.modalStatus}>
                    {selectedProduct.stock > 0 ? 'In stock' : 'Sold out'}
                  </span>
                  <Link
                    to={`/shop/${selectedProduct.id}`}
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