import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { products } from '../../lib/data';
import styles from '../../styles/home/MerchPreview.module.css';

export function MerchPreview() {
  return (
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
            <Link key={product.slug} to={`/shop/${product.slug}`} className={styles.merchCard}>
              <div className="media-frame media-frame--square">
                <img
                  src={product.image || '/placeholder.svg'}
                  alt={`${product.name} — ${product.type}`}
                  className={`media-frame__image ${styles.merchCard__image}`}
                />
              </div>
              <div className={styles.merchCard__details}>
                <p className={styles.merchCard__title}>{product.name}</p>
                <p className={styles.merchCard__price}>{product.price}</p>
              </div>
              <p className={styles.merchCard__type}>{product.type}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}