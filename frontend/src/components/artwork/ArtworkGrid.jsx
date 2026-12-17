import { useState } from 'react';
import { ImageLightbox } from '../ui/ImageLightbox';
import { ArtworkCard } from './ArtworkCard';
import { ArtworkDialog } from './ArtworkDialog';

/** Responsive grid of artworks with a shared detail dialog and full-screen viewer. */
export function ArtworkGrid({ artworks, eagerCount = 0 }) {
  const [active, setActive] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const viewFullScreen = (artwork) => {
    setActive(null);
    setLightboxIndex(Math.max(0, artworks.findIndex((item) => item.slug === artwork.slug)));
  };

  return (
    <>
      <div className="card-grid">
        {artworks.map((artwork, index) => (
          <ArtworkCard key={artwork.slug} artwork={artwork} onOpen={setActive} eager={index < eagerCount} />
        ))}
      </div>

      <ArtworkDialog artwork={active} onClose={() => setActive(null)} onViewFullScreen={viewFullScreen} />
      <ImageLightbox
        slides={artworks.map((artwork) => ({ src: artwork.image, alt: artwork.title }))}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
