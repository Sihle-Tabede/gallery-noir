import { Link } from 'react-router-dom';
import { LuArrowRight, LuShoppingBag } from 'react-icons/lu';
import { STATUS_LABELS } from '../../config/site';
import { productLine, useCart } from '../../context/CartContext';
import { swatchColour } from '../../lib/swatches';
import { WishlistButton } from '../artwork/WishlistButton';
import { AddArtworkToCart } from './AddArtworkToCart';
import styles from './ShopCard.module.css';

/** A product with one size and one colour can go straight into the cart from the grid. */
const singleOption = (product) => product.sizes.length <= 1 && product.colors.length <= 1;

/** Shop grid card for an original (`artwork`) or a merch item (`product`). */
export function ShopCard({ item, onOpenArtwork }) {
  const cart = useCart();

  if (item.kind === 'artwork') {
    const work = item.record;
    const available = work.status === 'available';
    return (
      <article className={`card zoom-on-hover ${styles.card}`}>
        <div className={`frame frame--portrait ${styles.frame}`}>
          <img src={work.image} alt={`${work.title}, ${work.medium}`} loading="lazy" decoding="async" />
          <span className={`${styles.flag} ${available ? styles.flagOriginal : ''}`}>
            {available ? 'Original · 1 of 1' : STATUS_LABELS.sold}
          </span>
        </div>
        <WishlistButton slug={work.slug} title={work.title} className={styles.wishlist} />
        <div className="card__caption">
          <div className="card__text">
            <p className="label">{item.categoryLabel}</p>
            <h3 className="card__title">
              <button type="button" className="card__link" onClick={() => onOpenArtwork(work)}>{work.title}</button>
            </h3>
            <p className="card__meta">{[work.medium, work.year].filter(Boolean).join(', ')}</p>
          </div>
          <p className="card__price">{available ? work.price : ''}</p>
        </div>
        {available && (
          <div className={styles.quick}>
            <AddArtworkToCart artwork={work} size="sm" />
          </div>
        )}
      </article>
    );
  }

  const product = item.record;
  const swatches = product.colors.slice(0, 5);
  return (
    <article className={`card zoom-on-hover ${styles.card}`}>
      <div className={`frame frame--portrait ${styles.frame}`}>
        <img src={product.image} alt={`${product.name}, ${product.type}`} loading="lazy" decoding="async" />
        {product.stock <= 0 && <span className={styles.flag}>Sold out</span>}
      </div>
      <div className="card__caption">
        <div className="card__text">
          <p className="label">{item.categoryLabel}</p>
          <h3 className="card__title">
            <Link to={`/shop/${product.slug}`} className="card__link">{product.name}</Link>
          </h3>
          <p className="card__meta">
            {product.colors.length > 1 ? `${product.colors.length} colours` : product.colors[0]}
            {product.sizes.length > 1 ? ` · ${product.sizes[0]}–${product.sizes.at(-1)}` : ''}
          </p>
          {swatches.length > 1 && (
            <span className={styles.swatches} aria-hidden="true">
              {swatches.map((colour) => <span key={colour} title={colour} style={{ '--swatch': swatchColour(colour) }} />)}
            </span>
          )}
        </div>
        <p className="card__price">{product.price}</p>
      </div>
      {product.stock > 0 && product.amount !== null && (
        <div className={styles.quick}>
          {singleOption(product) ? (
            <button
              type="button"
              className="button button--outline button--sm"
              onClick={() => cart.add(productLine(product, { size: product.sizes[0], color: product.colors[0] }))}
            >
              <LuShoppingBag className="icon icon--sm" aria-hidden="true" /> Add to cart
            </button>
          ) : (
            <Link to={`/shop/${product.slug}`} className="button button--outline button--sm">
              Choose size &amp; colour <LuArrowRight className="icon icon--sm" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </article>
  );
}

