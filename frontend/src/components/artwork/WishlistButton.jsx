import { useState } from 'react';
import { LuHeart } from 'react-icons/lu';
import clsx from 'clsx';
import { useWishlist } from '../../context/WishlistContext';
import styles from './WishlistButton.module.css';

const SPARKS = 8;

export function WishlistButton({ slug, title, className, variant = 'overlay' }) {
  const { toggle, isWishlisted } = useWishlist();
  const saved = isWishlisted(slug);
  const name = title ? ` ${title}` : '';
  // Bumped on every click so the animation restarts even on rapid taps.
  const [pulse, setPulse] = useState({ count: 0, saving: false });

  const handleClick = async (event) => {
    event.stopPropagation();
    // Celebrate only what really changed: signed-out visitors and failed saves get no burst.
    const nowSaved = await toggle(slug);
    if (nowSaved === null) return;
    setPulse((current) => ({ count: current.count + 1, saving: nowSaved }));
    if (nowSaved) navigator.vibrate?.(12); // a light tap on phones that support it
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={clsx(styles.button, styles[variant], className)}
      aria-label={saved ? `Remove${name} from wishlist` : `Save${name} to wishlist`}
      aria-pressed={saved}
    >
      <span className={styles.heartWrap} aria-hidden="true">
        <LuHeart
          key={pulse.count}
          className={clsx('icon icon--sm', styles.heart, pulse.count > 0 && (pulse.saving ? styles.pop : styles.release))}
          fill={saved ? 'currentColor' : 'none'}
        />
        {pulse.saving && (
          <span key={`burst-${pulse.count}`} className={styles.burst}>
            <span className={styles.ring} />
            {Array.from({ length: SPARKS }, (_, index) => (
              <span key={index} className={styles.spark} style={{ '--angle': `${(360 / SPARKS) * index}deg` }} />
            ))}
          </span>
        )}
      </span>
      {variant === 'inline' && (
        <span key={`label-${pulse.count}`} className={clsx(pulse.count > 0 && styles.label)}>
          {saved ? 'Saved' : 'Save'}
        </span>
      )}
    </button>
  );
}
