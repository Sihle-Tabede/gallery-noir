import { Link } from 'react-router-dom';
import { LuArrowRight, LuHeart, LuKeyRound, LuMessageCircle, LuPackage, LuShoppingBag, LuUserRound } from 'react-icons/lu';
import { getLocalArtworks, getMyOrders, getOrder } from '../../api/services';
import { useAdminList } from '../../hooks/useAdminList';
import { useWishlist } from '../../context/WishlistContext';
import { formatDate, formatPrice } from '../../lib/format';
import { OrderTracker } from './OrderTracker';
import styles from './AccountOverview.module.css';

const FINISHED = new Set(['delivered', 'cancelled']);
const ARTWORKS = new Map(getLocalArtworks().map((work) => [work.slug, work]));

// Shortcuts to the tasks collectors most often come to their account for.
const TASKS = [
  { to: '?section=orders', label: 'Track my orders', icon: LuPackage },
  { to: '?section=profile', label: 'Edit my details', icon: LuUserRound },
  { to: '?section=security', label: 'Change my password', icon: LuKeyRound },
  { to: '/contact', label: 'Ask the studio', icon: LuMessageCircle },
];

/** Orders, newest first, plus the full record (with history) of the one worth tracking. */
const loadOrders = async () => {
  const orders = await getMyOrders();
  const featured = orders.find((order) => !FINISHED.has(order.status)) || orders[0];
  return { orders, featured: featured ? await getOrder(featured.id) : null };
};

/** The collector's first view: the order in progress, saved works and quick tasks. */
export function AccountOverview() {
  const { items: data, error } = useAdminList(loadOrders);
  const { wishlist, count } = useWishlist();

  const orders = data?.orders || [];
  const active = orders.filter((order) => !FINISHED.has(order.status)).length;
  const saved = wishlist.map((slug) => ARTWORKS.get(slug)).filter(Boolean).slice(0, 4);

  return (
    <div className={styles.overview}>
      <dl className={styles.stats}>
        <div><dt>Orders in progress</dt><dd>{data ? active : '–'}</dd></div>
        <div><dt>Orders placed</dt><dd>{data ? orders.length : '–'}</dd></div>
        <div><dt>Saved works</dt><dd>{count}</dd></div>
      </dl>

      <section className={styles.card} aria-labelledby="overview-order">
        <header className={styles.cardHead}>
          <h2 id="overview-order" className="label">{data?.featured && !FINISHED.has(data.featured.status) ? 'Your order in progress' : 'Your latest order'}</h2>
          {orders.length > 0 && (
            <Link to="?section=orders" className="link-arrow">All orders <LuArrowRight className="icon icon--sm" aria-hidden="true" /></Link>
          )}
        </header>
        {error && <p className="form-error" role="alert">{error}</p>}
        {!data && !error && <p className="meta">Loading your orders…</p>}
        {data && !data.featured && (
          <div className={styles.empty}>
            <p className="muted">No orders yet. Originals, T-shirts and bags are waiting in the shop.</p>
            <Link className="button button--primary" to="/shop">
              <LuShoppingBag className="icon icon--sm" aria-hidden="true" />Visit the shop
            </Link>
          </div>
        )}
        {data?.featured && (
          <>
            <p className={styles.orderMeta}>
              <strong>{data.featured.reference}</strong>
              <span className="meta">Placed {formatDate(data.featured.created_at)} · {formatPrice(data.featured.total_amount)}</span>
            </p>
            <OrderTracker order={data.featured} />
          </>
        )}
      </section>

      <div className={styles.split}>
        <section className={styles.card} aria-labelledby="overview-saved">
          <header className={styles.cardHead}>
            <h2 id="overview-saved" className="label">Saved works</h2>
            <Link to="/wishlist" className="link-arrow">Wishlist <LuArrowRight className="icon icon--sm" aria-hidden="true" /></Link>
          </header>
          {saved.length === 0 ? (
            <p className="muted">
              Tap the heart <LuHeart className="icon icon--sm" aria-hidden="true" /> on any work to keep it here. <Link to="/gallery" className={styles.textLink}>Explore the gallery</Link>
            </p>
          ) : (
            <ul className={styles.saved}>
              {saved.map((work) => (
                <li key={work.slug}>
                  <Link to={`/shop?dept=originals&work=${work.slug}`}>
                    <img src={work.image} alt="" loading="lazy" decoding="async" />
                    <span>{work.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.card} aria-labelledby="overview-tasks">
          <header className={styles.cardHead}>
            <h2 id="overview-tasks" className="label">Quick tasks</h2>
          </header>
          <ul className={styles.tasks}>
            {TASKS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link to={to}>
                  <Icon className="icon icon--sm" aria-hidden="true" />
                  {label}
                  <LuArrowRight className={`icon icon--sm ${styles.taskArrow}`} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
