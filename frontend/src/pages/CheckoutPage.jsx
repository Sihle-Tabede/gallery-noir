import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowLeft, LuArrowRight, LuCircleCheck, LuLock, LuShoppingBag } from 'react-icons/lu';
import { createOrder, isOrderable } from '../api/services';
import { OrderTracker } from '../components/account/OrderTracker';
import { InquiryDialog } from '../components/artwork/InquiryDialog';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { LoadingState } from '../components/ui/LoadingState';
import { Seo } from '../components/ui/Seo';
import { payments, site } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { errorMessage } from '../lib/errors';
import { formatPrice } from '../lib/format';
import styles from './CheckoutPage.module.css';

const PROVINCES = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
  'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape',
];

const describeCart = (lines) => lines
  .map((line) => `${line.title}${line.meta ? ` (${line.meta})` : ''} × ${line.quantity}: ${formatPrice(line.amount * line.quantity)}`)
  .join('; ');

export default function CheckoutPage() {
  const { user, loading } = useAuth();
  const cart = useCart();
  const [placed, setPlaced] = useState(null);

  if (placed) return <Confirmation order={placed} />;
  if (loading) return <LoadingState message="Checking your session…" fullPage />;

  if (cart.lines.length === 0) {
    return (
      <section className="container section">
        <Seo title="Checkout" noindex />
        <div className={`empty-state empty-state--center ${styles.empty}`}>
          <LuShoppingBag className={styles.emptyIcon} aria-hidden="true" />
          <h1 className="h2">Your cart is empty.</h1>
          <p className="muted">Add an original, a T-shirt or a bag, then come back to place your order.</p>
          <Link to="/shop" className="button button--primary">Browse the shop <LuArrowRight className="icon icon--sm" aria-hidden="true" /></Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container section--tight">
      <Seo title="Checkout" noindex />
      <Breadcrumbs items={[{ label: 'Shop', to: '/shop' }, { label: 'Checkout' }]} />
      <header className={styles.header}>
        <p className="eyebrow">Checkout</p>
        <h1 className="h1">Place your order request.</h1>
        <p className="lead">
          Nothing is charged today. The studio reserves your pieces, confirms delivery and then sends
          payment details ({payments.methods.join(', ')}).
        </p>
      </header>

      <div className={styles.layout}>
        <div className={styles.main}>
          {user ? <DeliveryForm user={user} cart={cart} onPlaced={setPlaced} /> : <SignInPrompt />}
        </div>
        <OrderSummary cart={cart} />
      </div>
    </section>
  );
}

function SignInPrompt() {
  const next = encodeURIComponent('/checkout');
  return (
    <div className={styles.panel}>
      <h2 className="h3">Sign in to continue</h2>
      <p className="muted">
        Orders are linked to your collector account, so you can follow them and the studio can reach you.
        Your cart is saved while you sign in.
      </p>
      <div className={styles.signInActions}>
        <Link to={`/login?next=${next}`} className="button button--primary button--lg">Sign in</Link>
        <Link to={`/register?next=${next}`} className="button button--outline button--lg">Create an account</Link>
      </div>
    </div>
  );
}

function DeliveryForm({ user, cart, onPlaced }) {
  const [form, setForm] = useState({
    full_name: user.full_name || '',
    phone: user.phone || '',
    street: '',
    suburb: '',
    city: '',
    province: '',
    postal_code: '',
    country: 'South Africa',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [closed, setClosed] = useState(false);

  // Lines from the bundled catalogue (no studio server) cannot be ordered online.
  const offline = cart.lines.some((line) => !isOrderable(line));
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { notes, ...shippingAddress } = form;
      const order = await createOrder({ lines: cart.lines, shippingAddress, notes });
      cart.clear();
      onPlaced(order);
    } catch (requestError) {
      if (requestError.response?.status === 503) setClosed(true);
      setError(errorMessage(requestError, 'Your order could not be placed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (offline || closed) {
    return (
      <div className={styles.panel}>
        <h2 className="h3">Online ordering is paused</h2>
        <p className="muted">
          {closed && error ? `${error} ` : ''}
          Send the studio your cart instead: it will confirm availability, delivery and payment with you personally.
        </p>
        <InquiryDialog
          itemTitle={`Cart order (${cart.count} ${cart.count === 1 ? 'item' : 'items'})`}
          itemMeta={`${describeCart(cart.lines)}. Subtotal ${formatPrice(cart.subtotal)}`}
          triggerLabel="Send my cart to the studio"
          className="button--lg"
        />
      </div>
    );
  }

  return (
    <form className={styles.panel} onSubmit={submit}>
      <fieldset className="form" disabled={submitting}>
        <legend className={styles.legend}><h2 className="h3">Delivery details</h2></legend>

        <div className={styles.row}>
          <Field id="co-name" label="Full name">
            <input id="co-name" className="form-field" value={form.full_name} onChange={set('full_name')} autoComplete="name" minLength={2} maxLength={120} required />
          </Field>
          <Field id="co-phone" label="Mobile number">
            <input id="co-phone" className="form-field" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" pattern="0[0-9]{9}" maxLength={10} required />
          </Field>
        </div>
        <Field id="co-street" label="Street address">
          <input id="co-street" className="form-field" value={form.street} onChange={set('street')} autoComplete="address-line1" minLength={3} maxLength={200} required />
        </Field>
        <div className={styles.row}>
          <Field id="co-suburb" label="Suburb (optional)">
            <input id="co-suburb" className="form-field" value={form.suburb} onChange={set('suburb')} autoComplete="address-line2" maxLength={120} />
          </Field>
          <Field id="co-city" label="City or town">
            <input id="co-city" className="form-field" value={form.city} onChange={set('city')} autoComplete="address-level2" maxLength={120} required />
          </Field>
        </div>
        <div className={styles.row}>
          <Field id="co-province" label="Province">
            <select id="co-province" className="form-field" value={form.province} onChange={set('province')} autoComplete="address-level1" required>
              <option value="" disabled>Choose a province</option>
              {PROVINCES.map((province) => <option key={province}>{province}</option>)}
              <option value="Outside South Africa">Outside South Africa</option>
            </select>
          </Field>
          <Field id="co-postal" label="Postal code">
            <input id="co-postal" className="form-field" value={form.postal_code} onChange={set('postal_code')} autoComplete="postal-code" inputMode="numeric" maxLength={10} required />
          </Field>
        </div>
        <Field id="co-country" label="Country">
          <input id="co-country" className="form-field" value={form.country} onChange={set('country')} autoComplete="country-name" maxLength={80} required />
        </Field>
        <Field id="co-notes" label="Note for the studio (optional)">
          <textarea id="co-notes" className="form-field" rows={3} value={form.notes} onChange={set('notes')} maxLength={1000} placeholder="Framing questions, delivery instructions, a gift message…" />
        </Field>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" className="button button--primary button--lg button--block">
          {submitting ? 'Placing your order…' : `Place order request · ${formatPrice(cart.subtotal)}`}
        </button>
        <p className="form-hint">
          <LuLock className="icon icon--sm" aria-hidden="true" /> No payment is taken on this site. You will receive payment details once the studio confirms.
        </p>
      </fieldset>
    </form>
  );
}

function Field({ id, label, children }) {
  return (
    <div className="field">
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
    </div>
  );
}

function OrderSummary({ cart }) {
  return (
    <aside className={styles.summary} aria-label="Order summary">
      <div className={styles.summaryHead}>
        <h2 className="h3">Your order</h2>
        <button type="button" className="link-arrow" onClick={() => cart.setOpen(true)}>Edit cart</button>
      </div>
      <ul className={styles.items}>
        {cart.lines.map((line) => (
          <li key={line.key} className={styles.item}>
            <span className={styles.thumb}>
              <img src={line.image} alt="" loading="lazy" />
              {line.quantity > 1 && <span className={styles.qty}>{line.quantity}</span>}
            </span>
            <span className={styles.itemText}>
              <strong>{line.title}</strong>
              <small>{line.kind === 'artwork' ? 'Original' : line.meta}</small>
            </span>
            <span className={styles.itemPrice}>{formatPrice(line.amount * line.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className={styles.totals}>
        <div><dt>Subtotal</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
        <div><dt>Delivery</dt><dd>Quoted by the studio</dd></div>
        <div className={styles.total}><dt>Due today</dt><dd>R 0.00</dd></div>
      </dl>
      <Link to="/shop" className={styles.back}><LuArrowLeft className="icon icon--sm" aria-hidden="true" /> Continue shopping</Link>
    </aside>
  );
}

function Confirmation({ order }) {
  return (
    <section className="container container--narrow section">
      <Seo title="Order request received" noindex />
      <div className={styles.confirmation}>
        <LuCircleCheck className={styles.confirmIcon} aria-hidden="true" />
        <p className="eyebrow">Order request received</p>
        <h1 className="h1">Thank you.</h1>
        <p className="lead">
          Your reference is <strong className={styles.reference}>{order.reference}</strong>. Your pieces are reserved,
          and {site.artist}’s studio will be in touch within {site.responseTime.toLowerCase().replace('within ', '')} to
          confirm delivery and send payment details.
        </p>

        <OrderTracker order={order} />

        <ul className={styles.items}>
          {order.items.map((item) => (
            <li key={item.id} className={styles.item}>
              <span className={styles.itemText}>
                <strong>{item.item_name}</strong>
                <small>{[item.color, item.size, item.quantity > 1 && `× ${item.quantity}`].filter(Boolean).join(' · ') || 'Original'}</small>
              </span>
              <span className={styles.itemPrice}>{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className={styles.totals}>
          <div className={styles.total}><dt>Order total (excl. delivery)</dt><dd>{formatPrice(order.total_amount)}</dd></div>
        </dl>

        <div className={styles.signInActions}>
          <Link to="/account?section=orders" className="button button--primary">View my orders</Link>
          <Link to="/shop" className="button button--outline">Keep browsing</Link>
        </div>
      </div>
    </section>
  );
}
