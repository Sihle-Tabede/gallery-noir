import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuMinus, LuPlus, LuShoppingBag, LuTrash2, LuX } from 'react-icons/lu';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/format';
import styles from './CartDrawer.module.css';

const hrefFor = (line) => (line.kind === 'product' ? `/shop/${line.slug}` : `/shop?dept=originals&work=${line.slug}`);

/** Cart that slides in from the right whenever something is added. */
export function CartDrawer() {
  const { lines, count, subtotal, setQuantity, remove, open, setOpen, maxQuantity } = useCart();
  const close = () => setOpen(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="dialog__overlay" />
        <DialogPrimitive.Popup className={styles.drawer}>
          <header className={styles.header}>
            <DialogPrimitive.Title className={styles.title}>
              Your cart <span className={styles.count}>{count}</span>
            </DialogPrimitive.Title>
            <DialogPrimitive.Close className={styles.close} aria-label="Close cart">
              <LuX className="icon icon--sm" aria-hidden="true" />
            </DialogPrimitive.Close>
          </header>

          {lines.length === 0 ? (
            <div className={styles.empty}>
              <LuShoppingBag className={styles.emptyIcon} aria-hidden="true" />
              <p className="h3">Your cart is empty.</p>
              <p className="muted">Originals, T-shirts and bags you add will wait here.</p>
              <Link to="/shop" className="button button--primary" onClick={close}>
                Browse the shop <LuArrowRight className="icon icon--sm" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              <ul className={styles.lines}>
                {lines.map((line) => (
                  <li key={line.key} className={styles.line}>
                    <Link to={hrefFor(line)} className={styles.thumb} onClick={close}>
                      <img src={line.image} alt="" loading="lazy" />
                    </Link>
                    <div className={styles.lineBody}>
                      <span className={styles.lineKind}>{line.kind === 'artwork' ? 'Original' : 'Merch'}</span>
                      <Link to={hrefFor(line)} className={styles.lineTitle} onClick={close}>{line.title}</Link>
                      {line.meta && <span className={styles.lineMeta}>{line.meta}</span>}
                      <div className={styles.lineControls}>
                        {line.kind === 'product' ? (
                          <div className={styles.stepper} role="group" aria-label={`Quantity of ${line.title}`}>
                            <button type="button" onClick={() => setQuantity(line.key, line.quantity - 1)} aria-label="Decrease quantity">
                              <LuMinus aria-hidden="true" />
                            </button>
                            <span aria-live="polite">{line.quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(line.key, line.quantity + 1)}
                              disabled={line.quantity >= maxQuantity}
                              aria-label="Increase quantity"
                            >
                              <LuPlus aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <span className={styles.unique}>One of one</span>
                        )}
                        <button type="button" className={styles.remove} onClick={() => remove(line.key)}>
                          <LuTrash2 className="icon icon--sm" aria-hidden="true" /> Remove
                        </button>
                      </div>
                    </div>
                    <span className={styles.linePrice}>{formatPrice(line.amount * line.quantity)}</span>
                  </li>
                ))}
              </ul>

              <footer className={styles.footer}>
                <div className={styles.subtotal}>
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <p className={styles.note}>
                  Delivery is quoted by the studio. No payment is taken now: you place an order
                  request and receive payment details once it is confirmed.
                </p>
                <Link to="/checkout" className="button button--primary button--lg button--block" onClick={close}>
                  Checkout <LuArrowRight className="icon icon--sm" aria-hidden="true" />
                </Link>
                <button type="button" className={`button button--ghost button--block ${styles.keepShopping}`} onClick={close}>
                  Keep shopping
                </button>
              </footer>
            </>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
