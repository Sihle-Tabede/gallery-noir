import { PageHeader } from '../../components/home/page-header';
import { InquiryDialog } from '../../components/home/inquiry-dialog';  // fixed path
import { artworks } from '../../lib/data';

export default function MarketplacePage() {
  return (
    <>
      <PageHeader
        eyebrow="Marketplace"
        title="Original works for sale"
        description="One-of-a-kind paintings and drawings available to collect. Prices include a certificate of authenticity; shipping and framing quoted on inquiry."
      />

      <div className="container container--wide section">
        <div className="marketplace-page__list">
          {artworks.map((art) => (
            <div
              key={art.slug}
              className="marketplace-page__item"
            >
              <div className="marketplace-page__media media-frame media-frame--portrait">
                <img
                  src={art.image || '/placeholder.svg'}
                  alt={`${art.title}, ${art.medium}`}
                  className="media-frame__image marketplace-page__image"
                />
              </div>

              <div className="marketplace-page__content">
                <div className="stack stack--xs">
                  <h2 className="marketplace-page__title">
                    {art.title}
                  </h2>
                  <span className={art.status === 'available' ? 'status-pill status-pill--available' : 'status-pill status-pill--sold'}>
                    {art.status === 'available' ? 'Available' : 'Sold'}
                  </span>
                </div>
                <p className="marketplace-page__meta">
                  {art.medium} · {art.dimensions} · {art.year}
                </p>
                <p className="marketplace-page__meta text-prose" style={{ maxWidth: '42rem' }}>
                  {art.description}
                </p>
              </div>

              <div className="marketplace-page__actions">
                <span className="marketplace-page__price">
                  {art.price}
                </span>
                <InquiryDialog
                  itemTitle={art.title}
                  itemMeta={`${art.medium} · ${art.dimensions} · ${art.price}`}
                  triggerLabel={
                    art.status === 'available' ? 'Inquire to buy' : 'Join waitlist'
                  }
                  triggerVariant={art.status === 'available' ? 'default' : 'outline'}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}