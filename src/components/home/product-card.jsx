import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { InquiryDialog } from './inquiry-dialog';
import styles from '../../styles/home/ProductCard.module.css';

export function ProductCard({ product }) {
  return (
    <article className={styles.productCard}>
      <Link to={`/shop/${product.slug}`} className={`media-frame media-frame--square ${styles.productCard__media}`}>
        <img
          src={product.image}
          alt={`${product.name} — ${product.type}. ${product.description}`}
          className={`media-frame__image ${styles.productCard__image}`}
          loading="lazy"
        />
      </Link>
      <div className={styles.productCard__heading}>
        <div>
          <p className={styles.productCard__type}>{product.type}</p>
          <h2 className={styles.productCard__title}>
            <Link to={`/shop/${product.slug}`}>{product.name}</Link>
          </h2>
        </div>
        <span className={styles.productCard__price}>{product.price}</span>
      </div>
      <p className={styles.productCard__description}>{product.description}</p>
      <dl className={styles.productCard__details}>
        {product.colors.length > 0 && (
          <div className={styles.productCard__row}>
            <dt>Colours</dt>
            <dd>{product.colors.join(', ')}</dd>
          </div>
        )}
        {product.sizes.length > 0 && (
          <div className={styles.productCard__row}>
            <dt>Sizes</dt>
            <dd>{product.sizes.join(', ')}</dd>
          </div>
        )}
      </dl>
      <div className={styles.productCard__actions}>
        <Link to={`/shop/${product.slug}`} className="button button--outline">
          Details <ArrowUpRight className="icon icon--sm" />
        </Link>
        <InquiryDialog
          itemTitle={product.name}
          itemMeta={`${product.type} · ${product.price} · Sizes: ${product.sizes.join(', ')}`}
          triggerLabel="Inquire"
        />
      </div>
    </article>
  );
}
