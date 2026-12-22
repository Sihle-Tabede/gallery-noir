import { Link } from 'react-router-dom';
import { LuArrowRight, LuBanknote, LuHourglass, LuInbox, LuPackageOpen } from 'react-icons/lu';
import { adminArtworks, adminProducts, getInbox, getOrders } from '../../api/admin';
import { ORDER_STATUS_LABELS } from '../../config/site';
import { useAdminList } from '../../hooks/useAdminList';
import { formatDate, formatPrice } from '../../lib/format';
import { OrderProgressBar } from '../account/OrderTracker';
import { LoadingState } from '../ui/LoadingState';
import styles from './Admin.module.css';

const TO_FULFIL = new Set(['paid', 'processing']);
const ATTENTION = new Set(['pending', 'paid', 'processing']);
const SOLD = new Set(['paid', 'processing', 'shipped', 'delivered']);
const LOW_STOCK = 2;

const loadAll = async () => {
  const [orders, inbox, artworks, products] = await Promise.all([
    getOrders(), getInbox(), adminArtworks.list(), adminProducts.list(),
  ]);
  return { orders, inbox, artworks, products };
};

function Stat({ icon: Icon, label, value, detail, to }) {
  return (
    <Link to={to} className={styles.stat}>
      <span className={styles.statLabel}><Icon className="icon icon--sm" aria-hidden="true" />{label}</span>
      <strong className={styles.statValue}>{value}</strong>
      <span className={styles.statDetail}>{detail}</span>
    </Link>
  );
}

function Card({ title, link, children }) {
  return (
    <section className={styles.card}>
      <header className={styles.cardHead}>
        <h2 className="label">{title}</h2>
        {link && (
          <Link to={link.to} className="link-arrow">{link.label} <LuArrowRight className="icon icon--sm" aria-hidden="true" /></Link>
        )}
      </header>
      {children}
    </section>
  );
}

/** The studio's first view: what needs doing today, then how the shop stands. */
export function Overview() {
  const { items: data, error } = useAdminList(loadAll);

  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!data) return <LoadingState message="Gathering the studio's day…" />;

  const { orders, inbox, artworks, products } = data;
  const now = new Date();
  const month = now.toLocaleString('en-ZA', { month: 'long' });
  const thisMonth = (date) => {
    const value = new Date(date);
    return value.getMonth() === now.getMonth() && value.getFullYear() === now.getFullYear();
  };

  const pending = orders.filter((order) => order.status === 'pending');
  const toFulfil = orders.filter((order) => TO_FULFIL.has(order.status));
  // Counted by payment date. Orders paid before status history was recorded have none, so they fall back to the order date.
  const sales = orders.filter((order) => SOLD.has(order.status) && thisMonth(order.paid_at || order.created_at));
  const salesTotal = sales.reduce((sum, order) => sum + Number(order.total_amount), 0);
  const unread = inbox.filter((message) => message.status === 'new');

  const attention = orders
    .filter((order) => ATTENTION.has(order.status))
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .slice(0, 5);
  const count = (status) => artworks.filter((work) => work.status === status).length;
  const lowStock = products.filter((product) => product.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock);

  return (
    <div className={styles.overview}>
      <div className={styles.stats}>
        <Stat icon={LuHourglass} label="Awaiting confirmation" value={pending.length}
          detail={pending.length ? `Oldest from ${formatDate(attention[0]?.created_at)}` : 'Nothing waiting'} to="?section=orders" />
        <Stat icon={LuPackageOpen} label="To fulfil" value={toFulfil.length}
          detail="Paid or being processed" to="?section=orders" />
        <Stat icon={LuBanknote} label={`Sales in ${month}`} value={formatPrice(salesTotal)}
          detail={`${sales.length} ${sales.length === 1 ? 'order' : 'orders'} paid this month`} to="?section=orders" />
        <Stat icon={LuInbox} label="New messages" value={unread.length}
          detail={`${inbox.length} in the inbox`} to="?section=inbox" />
      </div>

      <div className={styles.cards}>
        <Card title="Needs attention" link={{ to: '?section=orders', label: 'All orders' }}>
          {attention.length === 0 ? (
            <p className="muted">All caught up. New order requests appear here first.</p>
          ) : (
            <ul className={styles.feed}>
              {attention.map((order) => (
                <li key={order.id}>
                  <span className={order.status === 'pending' ? 'badge badge--available' : 'badge'}>{ORDER_STATUS_LABELS[order.status]}</span>
                  <strong>{order.reference}</strong>
                  <OrderProgressBar status={order.status} />
                  <span className="meta">{order.customer_name || order.user_email} · {formatPrice(order.total_amount)} · {formatDate(order.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Latest messages" link={{ to: '?section=inbox', label: 'Inbox' }}>
          {inbox.length === 0 ? (
            <p className="muted">No messages yet.</p>
          ) : (
            <ul className={styles.feed}>
              {inbox.slice(0, 4).map((message) => (
                <li key={message.key}>
                  <span className={message.status === 'new' ? 'badge badge--available' : 'badge'}>{message.status}</span>
                  <strong>{message.name}</strong>
                  <span className="meta">{message.kind === 'inquiry' ? 'Collector inquiry' : 'Message'} · {formatDate(message.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Originals" link={{ to: '?section=artworks', label: 'Manage' }}>
          <dl className={styles.tally}>
            <div><dt>Available</dt><dd>{count('available')}</dd></div>
            <div><dt>Sold</dt><dd>{count('sold')}</dd></div>
            <div><dt>Hidden</dt><dd>{count('private')}</dd></div>
          </dl>
        </Card>

        <Card title="Merch stock" link={{ to: '?section=editions', label: 'Manage' }}>
          {lowStock.length === 0 ? (
            <p className="muted">Every item has more than {LOW_STOCK} in stock.</p>
          ) : (
            <ul className={styles.feed}>
              {lowStock.slice(0, 4).map((product) => (
                <li key={product.id}>
                  <span className={product.stock === 0 ? `badge ${styles.soldOut}` : 'badge'}>{product.stock === 0 ? 'Sold out' : `${product.stock} left`}</span>
                  <strong>{product.name}</strong>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
