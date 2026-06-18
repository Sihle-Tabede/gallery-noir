import { PageHeader } from '../../components/home/page-header';
import { InquiryDialog } from '../../components/home/inquiry-dialog';
import { artworks } from '../../lib/data';
import styles from '../../styles/app/MarketplacePage.module.css';

export default function MarketplacePage() {
  return (
    <>
      <PageHeader
        eyebrow="Marketplace"
        title="Original works for sale"
        description="One-of-a-kind paintings and drawings available to collect. Prices include a certificate of authenticity; shipping and framing quoted on inquiry."
      />

      <div className="container container--wide section">
        <div className={styles.marketplacePage__list}>
          {artworks.map((art) => {
            const isAvailable = art.status === 'available';
            return (
              <div key={art.slug} className={styles.marketplacePage__item}>
                <div className={`media-frame media-frame--portrait ${styles.marketplacePage__media}`}>
                  <img
                    src={art.image || '/placeholder.svg'}
                    alt={`${art.title}, ${art.medium}`}
                    className={`media-frame__image ${styles.marketplacePage__image}`}
                  />
                </div>

                <div className={styles.marketplacePage__content}>
                  <div className="stack stack--xs">
                    <h2 className={styles.marketplacePage__title}>{art.title}</h2>
                    <span
                      className={
                        isAvailable
                          ? `${styles.statusPill} ${styles['statusPill--available']}`
                          : `${styles.statusPill} ${styles['statusPill--sold']}`
                      }
                    >
                      {isAvailable ? 'Available' : 'Sold'}
                    </span>
                  </div>
                  <p className={styles.marketplacePage__meta}>
                    {art.medium} · {art.dimensions} · {art.year}
                  </p>
                  <p className={`${styles.marketplacePage__meta} text-prose`} style={{ maxWidth: '42rem' }}>
                    {art.description}
                  </p>
                </div>

                <div className={styles.marketplacePage__actions}>
                  <span className={styles.marketplacePage__price}>{art.price}</span>
                  <InquiryDialog
                    itemTitle={art.title}
                    itemMeta={`${art.medium} · ${art.dimensions} · ${art.price}`}
                    triggerLabel={isAvailable ? 'Inquire to buy' : 'Join waitlist'}
                    triggerVariant={isAvailable ? 'default' : 'outline'}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}