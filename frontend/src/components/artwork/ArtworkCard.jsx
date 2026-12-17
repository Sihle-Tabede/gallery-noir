import { STATUS_LABELS } from '../../config/site';
import { WishlistButton } from './WishlistButton';
import styles from './ArtworkCard.module.css';

export function ArtworkCard({ artwork, onOpen, eager = false }) {
  const available = artwork.status === 'available';

  return (
    <article className="card zoom-on-hover">
      <div className="frame frame--portrait">
        <img
          src={artwork.image}
          alt={`${artwork.title}, ${artwork.medium}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        {!available && <span className={styles.flag}>{STATUS_LABELS.sold}</span>}
      </div>
      <WishlistButton slug={artwork.slug} title={artwork.title} className={styles.wishlist} />

      <div className="card__caption">
        <div className="card__text">
          <h3 className="card__title">
            <button type="button" className="card__link" onClick={() => onOpen(artwork)}>
              {artwork.title}
            </button>
          </h3>
          <p className="card__meta">{[artwork.medium, artwork.year].filter(Boolean).join(', ')}</p>
        </div>
        {available && <p className="card__price">{artwork.price}</p>}
      </div>
    </article>
  );
}
