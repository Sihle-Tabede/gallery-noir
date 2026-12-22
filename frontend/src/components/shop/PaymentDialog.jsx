import { useState } from 'react';
import { LuCreditCard, LuLock } from 'react-icons/lu';
import clsx from 'clsx';
import { payments } from '../../config/site';
import { InquiryDialog } from '../artwork/InquiryDialog';
import { Dialog, DialogContent, DialogTitle } from '../ui/Dialog';

/**
 * "Buy now" for an item. Online payment is not live yet, so it explains
 * that checkout is coming soon and offers the inquiry form instead, so a sale is never lost.
 */
export function PaymentDialog({ itemTitle, itemMeta, price, triggerLabel = 'Buy now', variant = 'outline', className }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button type="button" className={clsx('button', `button--${variant}`, className)} onClick={() => setOpen(true)}>
        <LuCreditCard className="icon icon--sm" aria-hidden="true" /> {triggerLabel}
      </button>

      <DialogContent>
        <div className="form">
          <div className="dialog__header">
            <span className="badge">Coming soon</span>
            <DialogTitle>Online payment is coming soon</DialogTitle>
            <p className="meta">
              Secure checkout for {itemTitle}{price ? ` (${price})` : ''} is being set up.
              Until then, send the studio an inquiry. It will confirm availability, delivery
              and a payment option with you personally.
            </p>
          </div>

          <dl className="payment-methods">
            <dt className="label">Planned payment methods</dt>
            <dd>{payments.methods.join(' · ')}</dd>
          </dl>

          <InquiryDialog
            itemTitle={itemTitle}
            itemMeta={itemMeta}
            triggerLabel="Inquire to buy instead"
            className="button--lg button--block"
          />
          <p className="form-hint">
            <LuLock className="icon icon--sm" aria-hidden="true" /> No payment is taken on this site yet.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
