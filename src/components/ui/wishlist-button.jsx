import { Heart } from 'lucide-react';
import { useWishlist } from '../../hooks/useWishlist';
import styles from '../../styles/ui/WishlistButton.module.css';

export function WishlistButton({ slug, className = '', size = 'default' }) {
  const { toggle, isWishlisted } = useWishlist();
  const liked = isWishlisted(slug);

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        toggle(slug);
      }}
      className={`${styles.wishlistButton} ${liked ? styles.wishlistButtonActive : ''} ${className}`}
      aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
      data-size={size}
    >
      <Heart size={size === 'small' ? 16 : 20} fill={liked ? 'currentColor' : 'none'} />
    </button>
  );
}