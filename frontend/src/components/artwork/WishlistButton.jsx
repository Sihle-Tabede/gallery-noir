import { LuHeart } from 'react-icons/lu';
import clsx from 'clsx';
import { useWishlist } from '../../context/WishlistContext';
import styles from './WishlistButton.module.css';

export function WishlistButton({ slug, title, className, variant = 'overlay' }) {
  const { toggle, isWishlisted } = useWishlist();
  const saved = isWishlisted(slug);
  const name = title ? ` ${title}` : '';

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        toggle(slug);
      }}
      className={clsx(styles.button, styles[variant], className)}
      aria-label={saved ? `Remove${name} from wishlist` : `Save${name} to wishlist`}
      aria-pressed={saved}
    >
      <LuHeart className="icon icon--sm" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      {variant === 'inline' && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
