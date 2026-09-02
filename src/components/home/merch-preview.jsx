import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../api/services';
import { LoadingSpinner } from '../ui/loading-spinner';
import styles from '../../styles/home/MerchPreview.module.css';

export function MerchPreview() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getProducts()
      .then((items) => active && setProducts(items.slice(0, 3)))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={`section--divider ${styles.merchPreview}`}>
      <div className={`container container--wide section--lg ${styles.merchInner}`}>
        <div className={styles.merchHeader}>
          <div>
            <p className="eyebrow">Studio editions</p>
            <h2 className="feature-section__title">The work, beyond the wall.</h2>
          </div>
          <p className={styles.merchLead}>
            Small-batch objects and wearable pieces carrying details from the studio archive.
          </p>
        </div>

        {loading ? (
          <div className={styles.loadingState}>
            <LoadingSpinner message="Preparing studio editions…" />
          </div>
        ) : (
          <div className={styles.merchGrid}>
            {products.map((product, index) => (
              <Link key={product.slug} to={`/shop/${product.slug}`} className={styles.merchCard}>
                <div className={styles.merchMedia}>
                  <img src={product.image} alt={`${product.name}, ${product.type}`} loading="lazy" />
                  <span className={styles.merchIndex}>{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className={styles.merchDetails}>
                  <span>
                    <span className={styles.merchTitle}>{product.name}</span>
                    <span className={styles.merchType}>{product.type}</span>
                  </span>
                  <span className={styles.merchPrice}>{product.price}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <Link to="/shop" className={styles.merchLink}>
          Explore all editions
          <ArrowUpRight className="icon icon--sm" />
        </Link>
      </div>
    </section>
  );
}
