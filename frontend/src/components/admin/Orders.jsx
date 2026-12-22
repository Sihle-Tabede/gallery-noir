import { useState } from 'react';
import { LuReply } from 'react-icons/lu';
import { toast } from 'sonner';
import { getOrderDetail, getOrders, setOrderStatus } from '../../api/admin';
import { ORDER_STATUS_LABELS } from '../../config/site';
import { useAdminList } from '../../hooks/useAdminList';
import { errorMessage } from '../../lib/errors';
import { formatDate, formatPrice } from '../../lib/format';
import { OrderDisclosure, OrderItems } from '../account/OrderItems';
import { OrderProgressBar } from '../account/OrderTracker';
import { FilterChips } from '../ui/FilterChips';
import { LoadingState } from '../ui/LoadingState';
import styles from './Admin.module.css';

// Mirrors the API's allowed transitions; cancelling returns reserved stock and works to the shop.
const NEXT_STATUSES = {
  pending: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const FILTERS = [
  { value: 'open', label: 'Open' },
  { value: 'all', label: 'All' },
  ...Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];
const OPEN = new Set(['pending', 'paid', 'processing', 'shipped']);

const replyLink = (order) => {
  const subject = `Your Gallery Noir order ${order.reference}`;
  const body = `Hello ${order.customer_name || ''},\n\nThank you for your order ${order.reference} (${formatPrice(order.total_amount)}).\n\n`;
  return `mailto:${encodeURIComponent(order.user_email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

/** Order requests from the shop, with status changes and a reply link for payment details. */
export function Orders() {
  const { items, error, reload } = useAdminList(getOrders);
  const [filter, setFilter] = useState('open');

  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!items) return <LoadingState message="Loading orders…" />;

  const changeStatus = async (order, status) => {
    try {
      await setOrderStatus(order.id, status);
      toast.success(`${order.reference} is now ${ORDER_STATUS_LABELS[status].toLowerCase()}.`);
      reload();
    } catch (actionError) {
      toast.error(errorMessage(actionError, 'That did not work. Please try again.'));
    }
  };

  const visible = items.filter((order) => (filter === 'all' ? true : filter === 'open' ? OPEN.has(order.status) : order.status === filter));

  return (
    <>
      <FilterChips label="Filter orders" options={FILTERS} value={filter} onChange={setFilter} />
      {visible.length === 0 && (
        <p className="muted">{items.length ? 'No orders with this status.' : 'No orders yet. Order requests from the shop appear here.'}</p>
      )}
      <ul className={styles.list}>
        {visible.map((order) => (
          <li key={order.id}>
            <OrderDisclosure
              summary={(
                <>
                  <span className={order.status === 'pending' ? 'badge badge--available' : 'badge'}>{ORDER_STATUS_LABELS[order.status]}</span>
                  <strong>{order.reference}</strong>
                  <OrderProgressBar status={order.status} />
                  <span className="meta">
                    {order.customer_name || order.user_email} · {formatPrice(order.total_amount)} · {formatDate(order.created_at)}
                  </span>
                </>
              )}
            >
              <OrderItems key={order.status} orderId={order.id} load={getOrderDetail} audience="studio">
                {() => (
                  <div className={styles.actions}>
                    <a className="button button--primary button--sm" href={replyLink(order)}>
                      <LuReply className="icon icon--sm" aria-hidden="true" />Email {order.user_email}
                    </a>
                    {NEXT_STATUSES[order.status].length > 0 && (
                      <select
                        className={`form-field ${styles.status}`}
                        aria-label={`Move ${order.reference} to`}
                        value=""
                        onChange={(event) => changeStatus(order, event.target.value)}
                      >
                        <option value="" disabled>Move to…</option>
                        {NEXT_STATUSES[order.status].map((status) => (
                          <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </OrderItems>
            </OrderDisclosure>
          </li>
        ))}
      </ul>
    </>
  );
}
