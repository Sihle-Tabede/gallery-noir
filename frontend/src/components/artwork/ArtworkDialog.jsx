import { LuMaximize2 } from 'react-icons/lu';
import { STATUS_LABELS } from '../../config/site';
import { PaymentDialog } from '../shop/PaymentDialog';
import { Dialog, DialogContent, DialogTitle } from '../ui/Dialog';
import { InquiryDialog } from './InquiryDialog';
import { WishlistButton } from './WishlistButton';
import styles from './ArtworkDialog.module.css';

/** Detail view for a single artwork, with full-screen viewing and an inquiry action. */
export function ArtworkDialog({ artwork, onClose, onViewFullScreen }) {
  return (
    <Dialog open={Boolean(artwork)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="dialog__panel--wide">
        {artwork && <ArtworkDetails artwork={artwork} onViewFullScreen={onViewFullScreen} />}
      </DialogContent>
    </Dialog>
  );
}

function ArtworkDetails({ artwork, onViewFullScreen }) {
  const available = artwork.status === 'available';
  const specs = [
    ['Medium', artwork.medium],
    ['Dimensions', artwork.dimensions],
    ['Year', artwork.year],
    ['Status', available ? STATUS_LABELS.available : `${STATUS_LABELS.sold} · private collection`],
  ].filter(([, value]) => value);

  return (
    <div className={styles.layout}>
      <button type="button" className={styles.media} onClick={() => onViewFullScreen(artwork)}>
        <img src={artwork.image} alt={`${artwork.title}, ${artwork.medium}`} />
        <span className={styles.expand}>
          <LuMaximize2 className="icon icon--sm" aria-hidden="true" /> View full screen
        </span>
      </button>

      <div className={styles.content}>
        <div className={styles.heading}>
          <span className={`badge ${available ? 'badge--available' : ''}`}>
            {available ? STATUS_LABELS.available : STATUS_LABELS.sold}
          </span>
          <DialogTitle className={styles.title}>{artwork.title}</DialogTitle>
          {available && <p className={styles.price}>{artwork.price}</p>}
        </div>

        {artwork.description && <p className="muted">{artwork.description}</p>}

        <dl className={styles.specs}>
          {specs.map(([term, value]) => (
            <div key={term}>
              <dt className="label">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className={styles.actions}>
          <InquiryDialog
            itemTitle={artwork.title}
            itemMeta={[artwork.medium, artwork.dimensions, available && artwork.price].filter(Boolean).join(' · ')}
            triggerLabel={available ? 'Inquire to collect' : 'Ask about similar work'}
            variant={available ? 'primary' : 'outline'}
          />
          {available && (
            <PaymentDialog
              itemTitle={artwork.title}
              itemMeta={[artwork.medium, artwork.dimensions, artwork.price].filter(Boolean).join(' · ')}
              price={artwork.price}
            />
          )}
          <WishlistButton slug={artwork.slug} title={artwork.title} variant="inline" />
        </div>
      </div>
    </div>
  );
}
