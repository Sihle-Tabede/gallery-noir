import { Link } from 'react-router-dom';
import { getMyOrders, getOrder } from '../../api/services';
import { ORDER_STATUS_LABELS } from '../../config/site';
import { useAdminList } from '../../hooks/useAdminList';
import { formatDate, formatPrice } from '../../lib/format';
import { OrderDisclosure, OrderItems } from './OrderItems';
import { OrderProgressBar } from './OrderTracker';
import styles from './Orders.module.css';

/** The signed-in customer's order requests, newest first. */
export function MyOrders() {
  const { items: orders, error } = useAdminList(getMyOrders);

  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!orders) return <p className="meta">Loading your orders…</p>;

  return (
    <div className="form">
      <h2 className="h3">My orders</h2>
      {orders.length === 0 ? (
        <>
          <p className="muted">You have not placed an order yet. Originals, T-shirts and bags are waiting in the shop.</p>
          <Link className="button button--primary" to="/shop">Visit the shop</Link>
        </>
      ) : (
        <>
          <p className="muted">
            Orders awaiting confirmation are reserved for you. The studio sends payment details by email once it confirms.
          </p>
          <ul className={styles.list}>
            {orders.map((order) => (
              <li key={order.id}>
                <OrderDisclosure
                  summary={(
                    <>
                      <span className={order.status === 'pending' ? 'badge badge--available' : 'badge'}>
                        {ORDER_STATUS_LABELS[order.status] || order.status}
                      </span>
                      <strong>{order.reference}</strong>
                      <OrderProgressBar status={order.status} />
                      <span className="meta">{formatDate(order.created_at)} · {formatPrice(order.total_amount)}</span>
                    </>
                  )}
                >
                  <OrderItems orderId={order.id} load={getOrder} />
                </OrderDisclosure>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
