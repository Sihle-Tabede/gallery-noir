import { LuCheck, LuShoppingBag } from 'react-icons/lu';
import clsx from 'clsx';
import { toast } from 'sonner';
import { artworkLine, useCart } from '../../context/CartContext';

/** "Add to cart" for an available original; once added it offers to open the cart instead. */
export function AddArtworkToCart({ artwork, className, size }) {
  const cart = useCart();
  const sizeClass = size && `button--${size}`;

  // Works without a public price are sold by private inquiry only.
  if (artwork.amount === null || artwork.amount === undefined) return null;

  // Shown inside the artwork dialog, so confirm with a toast rather than stacking the drawer on top.
  const add = () => {
    cart.add(artworkLine(artwork), { reveal: false });
    toast.success(`${artwork.title} is in your cart`, {
      action: { label: 'View cart', onClick: () => cart.setOpen(true) },
    });
  };

  if (cart.has('artwork', artwork.id)) {
    return (
      <button type="button" className={clsx('button button--outline', sizeClass, className)} onClick={() => cart.setOpen(true)}>
        <LuCheck className="icon icon--sm" aria-hidden="true" /> In your cart
      </button>
    );
  }

  return (
    <button type="button" className={clsx('button button--primary', sizeClass, className)} onClick={add}>
      <LuShoppingBag className="icon icon--sm" aria-hidden="true" /> Add to cart
    </button>
  );
}
