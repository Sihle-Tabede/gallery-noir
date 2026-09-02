import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { Zoom, Fullscreen, Thumbnails } from 'yet-another-react-lightbox/plugins';

export function ImageLightbox({ images, open, onClose, initialIndex = 0 }) {
  if (!images || images.length === 0) return null;

  const slides = images.map((img) => ({
    src: img,
    alt: 'Artwork',
  }));

  return (
    <Lightbox
      open={open}
      close={onClose}
      slides={slides}
      index={initialIndex}
      plugins={[Zoom, Fullscreen, Thumbnails]}
      zoom={{
        maxZoomPixelRatio: 3,
      }}
      styles={{
        container: { backgroundColor: 'rgba(27, 29, 25, 0.96)' },
      }}
      carousel={{
        finite: true,
      }}
    />
  );
}
