import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '../ui/dialog';
import { InquiryDialog } from '../home/inquiry-dialog';
import { cn } from '../../lib/utils';

const filters = [
  { value: 'all', label: 'All work' },
  { value: 'painting', label: 'Paintings' },
  { value: 'drawing', label: 'Drawings' },
];

export function GalleryGrid({ artworks }) {
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(null);

  const visible =
    filter === 'all'
      ? artworks
      : artworks.filter((a) => a.category === filter);

  return (
    <div className="container container--wide section">
      <div className="gallery-toolbar">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={cn('filter-chip', filter === f.value && 'filter-chip--active')}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="gallery-grid" style={{ marginTop: '2.5rem' }}>
        {visible.map((art) => (
          <button
            key={art.slug}
            type="button"
            onClick={() => setActive(art)}
            className="gallery-card"
          >
            <div className="media-frame media-frame--portrait">
              <img
                src={art.image || '/placeholder.svg'}
                alt={`${art.title}, ${art.medium}`}
                className="media-frame__image gallery-card__image"
              />
              {art.status === 'sold' && (
                <span className="gallery-card__badge">
                  Sold
                </span>
              )}
            </div>
            <div className="stack stack--xs" style={{ marginTop: '0.85rem' }}>
              <h2 className="gallery-card__title">
                {art.title}
              </h2>
              <span className="gallery-card__price">{art.price}</span>
            </div>
            <p className="gallery-card__meta">
              {art.medium} · {art.year}
            </p>
          </button>
        ))}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="dialog__panel--wide dialog__panel--flush">
          {active && (
            <div className="gallery-modal__layout">
              <div className="gallery-modal__media media-frame media-frame--portrait">
                <img
                  src={active.image || '/placeholder.svg'}
                  alt={`${active.title}, ${active.medium}`}
                  className="media-frame__image"
                />
              </div>
              <div className="gallery-modal__content">
                <DialogTitle>
                  {active.title}
                </DialogTitle>
                <p className="gallery-modal__meta">
                  {active.medium} · {active.dimensions} · {active.year}
                </p>
                <p className="text-prose">
                  {active.description}
                </p>
                <div className="gallery-modal__footer">
                  <div className="marketplace-page__actions">
                    <div>
                      <p className="section-title" style={{ fontSize: '1.45rem' }}>{active.price}</p>
                      <p className="gallery-modal__status">
                        {active.status === 'available'
                          ? 'Available — original'
                          : 'Sold — prints may be available'}
                      </p>
                    </div>
                    <InquiryDialog
                      itemTitle={active.title}
                      itemMeta={`${active.medium} · ${active.dimensions} · ${active.price}`}
                      triggerLabel={
                        active.status === 'available' ? 'Inquire to buy' : 'Ask about prints'
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}