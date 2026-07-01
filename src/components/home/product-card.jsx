import { InquiryDialog } from './inquiry-dialog';
import styles from '../../styles/home/ProductCard.module.css';

export function ProductCard({ product }) {
  return (
    <article className={styles.productCard}>
      <div className="media-frame media-frame--square">
        <img
          src={product.image || '/placeholder.svg'}
          alt={`${product.name} — ${product.type}. ${product.description}`}
          className={`media-frame__image ${styles.productCard__image}`}
        />
      </div>
      <div className="stack stack--xs" style={{ marginTop: '1rem' }}>
        <h2 className={styles.productCard__title}>{product.name}</h2>
        <span className={styles.productCard__price}>{product.price}</span>
      </div>
      <p className={styles.productCard__description}>{product.description}</p>
      <dl className={styles.productCard__details}>
        <div className={styles.productCard__row}>
          <dt>Colors:</dt>
          <dd>{product.colors.join(', ')}</dd>
        </div>
        <div className={styles.productCard__row}>
          <dt>Sizes:</dt>
          <dd>{product.sizes.join(', ')}</dd>
        </div>
      </dl>
      <div className={styles.productCard__actions}>
        <InquiryDialog
          itemTitle={product.name}
          itemMeta={`${product.type} · ${product.price} · Sizes: ${product.sizes.join(', ')}`}
          triggerLabel="Inquire to order"
          triggerClassName="button--full"
        />
      </div>
    </article>
  );
}