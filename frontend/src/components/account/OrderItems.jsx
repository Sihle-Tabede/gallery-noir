import { useEffect, useState } from 'react';
import { toMediaUrl } from '../../api/client';
import { errorMessage } from '../../lib/errors';
import { formatPrice } from '../../lib/format';
import { OrderTracker } from './OrderTracker';
import styles from './Orders.module.css';

/**
 * The lines of one order, fetched when first shown. `load(id)` returns the full order;
 * used by both the customer's account and the studio admin.
 */
export function OrderItems({ orderId, load, audience = 'customer', children }) {
  const [state, setState] = useState({ order: null, error: '' });

  useEffect(() => {
    let active = true;
    load(orderId)
      .then((order) => active && setState({ order, error: '' }))
      .catch((error) => active && setState({ order: null, error: errorMessage(error, 'Could not load this order.') }));
    return () => {
      active = false;
    };
  }, [orderId, load]);

  if (state.error) return <p className="form-error" role="alert">{state.error}</p>;
  if (!state.order) return <p className="meta">Loading order…</p>;

  const { order } = state;
  const address = Object.entries(order.shipping_address || {})
    .filter(([key, value]) => value && !['full_name', 'phone'].includes(key))
    .map(([, value]) => value)
    .join(', ');

  return (
    <div className={styles.detail}>
      <OrderTracker order={order} audience={audience} />
      <ul className={styles.lines}>
        {order.items.map((item) => (
          <li key={item.id}>
            {item.item_image && <img src={toMediaUrl(item.item_image)} alt="" loading="lazy" />}
            <span className={styles.lineText}>
              <strong>{item.item_name}</strong>
              <small>
                {[item.artwork_id ? 'Original' : null, item.color, item.size, `× ${item.quantity}`].filter(Boolean).join(' · ')}
              </small>
            </span>
            <span className={styles.linePrice}>{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className={styles.facts}>
        {order.shipping_address?.full_name && <div><dt>Deliver to</dt><dd>{order.shipping_address.full_name}{order.shipping_address.phone ? ` · ${order.shipping_address.phone}` : ''}</dd></div>}
        {address && <div><dt>Address</dt><dd>{address}</dd></div>}
        {order.notes && <div><dt>Note</dt><dd>{order.notes}</dd></div>}
      </dl>
      {children?.(order)}
    </div>
  );
}

/** A collapsible order row whose contents mount (and load) only once it is opened. */
export function OrderDisclosure({ summary, children }) {
  const [opened, setOpened] = useState(false);
  return (
    <details className={styles.order} onToggle={(event) => event.currentTarget.open && setOpened(true)}>
      <summary>{summary}</summary>
      {opened && children}
    </details>
  );
}
