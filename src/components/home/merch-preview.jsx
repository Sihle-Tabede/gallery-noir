import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { products } from '../../lib/data';
import styles from '../../styles/home/MerchPreview.module.css';

export function MerchPreview() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
    document.body.style.overflow = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
  };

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

          <div className={styles.merchGrid}>
            {products.map((product) => (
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
                    alt={`${product.name} — ${product.type}`}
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
              {/* Image – fills the left side */}
              <div className={styles.modalMedia}>
                <img
                  src={selectedProduct.image || '/placeholder.svg'}
                  alt={selectedProduct.name}
                />
              </div>

              {/* Product details – right side */}
              <div className={styles.modalContent}>
                <h2 id="modal-title" className={styles.modalTitle}>
                  {selectedProduct.name}
                </h2>
                <p className={styles.modalPrice}>{selectedProduct.price}</p>
                <p className={styles.modalCategory}>
                  {selectedProduct.type}
                </p>
                <p className={styles.modalDescription}>
                  {selectedProduct.description || 'A stunning piece from the limited collection. Each item is made with care and intention.'}
                </p>

                {/* Additional details – if available */}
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