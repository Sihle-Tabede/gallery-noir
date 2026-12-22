import { LuCheck, LuCircleX, LuHourglass, LuHouse, LuPackageOpen, LuTruck, LuWallet } from 'react-icons/lu';
import clsx from 'clsx';
import styles from './OrderTracker.module.css';

/** The journey of an order, in order. Cancelled is a separate ending, not a step. */
const STEPS = [
  { status: 'pending', label: 'Awaiting confirmation', icon: LuHourglass },
  { status: 'paid', label: 'Paid', icon: LuWallet },
  { status: 'processing', label: 'Being processed', icon: LuPackageOpen },
  { status: 'shipped', label: 'Shipped', icon: LuTruck },
  { status: 'delivered', label: 'Delivered', icon: LuHouse },
];
const INDEX = Object.fromEntries(STEPS.map((step, index) => [step.status, index]));

/** One conversational line on where the order stands, for the customer or the studio. */
const HEADLINES = {
  customer: {
    pending: ['The studio is confirming your order', 'Your pieces are reserved. Payment details follow by email once availability and delivery are confirmed.'],
    paid: ['Payment received, thank you', 'The studio is getting your order ready.'],
    processing: ['Your order is being processed', 'It is being prepared and carefully packed for delivery.'],
    shipped: ['Your order is on its way', 'It has left the studio and is travelling to you.'],
    delivered: ['Delivered. Enjoy your new piece', 'Thank you for collecting from the studio.'],
    cancelled: ['This order was cancelled', ''],
  },
  studio: {
    pending: ['Waiting for you to confirm', 'Confirm availability and delivery, then send payment details.'],
    paid: ['Paid: ready to prepare', 'Move it to "Being processed" when work on it starts.'],
    processing: ['Being processed', 'Mark it shipped once it has left the studio.'],
    shipped: ['On its way to the customer', 'Mark it delivered when it arrives.'],
    delivered: ['Delivered', 'This order is complete.'],
    cancelled: ['Cancelled', 'Reserved stock and originals went back to the shop.'],
  },
};

const formatWhen = (value) => new Date(value).toLocaleString('en-ZA', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});

/** When each status was first reached. Older orders have no history: use the dates we do have. */
const reachedAt = (order) => {
  const times = {};
  (order.history || []).forEach((entry) => {
    if (!times[entry.status]) times[entry.status] = entry.created_at;
  });
  if (!times.pending && order.created_at) times.pending = order.created_at;
  if (!times[order.status] && order.updated_at) times[order.status] = order.updated_at;
  return times;
};

/** The furthest step reached before a cancellation (history tells; otherwise the first step). */
const lastStepBeforeCancel = (order) => {
  const reached = (order.history || []).map((entry) => INDEX[entry.status]).filter((index) => index !== undefined);
  return reached.length ? Math.max(...reached) : 0;
};

/**
 * Animated progress line for an order. `audience` words the headline for the customer or the
 * studio. Steps fill in turn, the current one pulses, and a cancelled order ends in a red stop.
 */
export function OrderTracker({ order, audience = 'customer' }) {
  const cancelled = order.status === 'cancelled';
  const current = cancelled ? lastStepBeforeCancel(order) : (INDEX[order.status] ?? 0);
  const times = reachedAt(order);
  const [headline, detail] = HEADLINES[audience][order.status] || HEADLINES[audience].pending;

  // A cancelled order shows the steps it reached, then the stop; the rest are dropped.
  const steps = cancelled
    ? [...STEPS.slice(0, current + 1), { status: 'cancelled', label: 'Cancelled', icon: LuCircleX }]
    : STEPS;
  const activeIndex = cancelled ? steps.length - 1 : current;
  const wasPaid = (order.history || []).some((entry) => entry.status === 'paid');

  const cancelNote = audience === 'customer'
    ? (wasPaid
      ? 'Your reserved pieces went back to the shop. The studio will be in touch to arrange your refund.'
      : 'Your reserved pieces went back to the shop. Nothing was charged.')
    : detail;

  return (
    <section className={clsx(styles.tracker, cancelled && styles.cancelled)} aria-label="Order progress">
      <div className={styles.head}>
        <p className={styles.headline}>{headline}</p>
        {(cancelled ? cancelNote : detail) && <p className={styles.detail}>{cancelled ? cancelNote : detail}</p>}
      </div>

      <ol className={styles.steps} style={{ '--count': steps.length }}>
        {steps.map((step, index) => {
          const state = index < activeIndex ? 'done' : index === activeIndex ? 'current' : 'upcoming';
          const Icon = step.icon;
          const when = times[step.status];
          return (
            <li
              key={step.status}
              className={clsx(styles.step, styles[state], step.status === 'cancelled' && styles.stop)}
              style={{ '--i': index }}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className={styles.node}>
                <Icon className={styles.icon} aria-hidden="true" />
                {state === 'done' && (
                  <span className={styles.check} aria-hidden="true"><LuCheck /></span>
                )}
              </span>
              <span className={styles.text}>
                <span className={styles.label}>{step.label}</span>
                <span className={styles.when}>
                  {state === 'upcoming' ? 'Up next' : when ? formatWhen(when) : ''}
                </span>
                <span className="sr-only">
                  {state === 'done' ? ' (completed)' : state === 'current' ? ' (current)' : ' (not yet)'}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Slim segmented bar for list rows: how far along an order is, at a glance. */
export function OrderProgressBar({ status }) {
  const cancelled = status === 'cancelled';
  const reached = cancelled ? -1 : (INDEX[status] ?? 0);
  return (
    <span className={clsx(styles.mini, cancelled && styles.miniCancelled)} aria-hidden="true">
      {STEPS.map((step, index) => (
        <span key={step.status} className={clsx(styles.segment, index <= reached && styles.segmentOn)} style={{ '--i': index }} />
      ))}
    </span>
  );
}
