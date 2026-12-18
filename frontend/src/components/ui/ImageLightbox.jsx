import Lightbox from 'yet-another-react-lightbox';
import { Fullscreen, Thumbnails, Zoom } from 'yet-another-react-lightbox/plugins';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';

/** Full-screen viewer. `slides` are `{ src, alt }`; `index` null keeps it closed. */
export function ImageLightbox({ slides, index, onClose }) {
  if (!slides.length) return null;

  return (
    <Lightbox
      open={index !== null}
      close={onClose}
      index={index ?? 0}
      slides={slides}
      plugins={[Zoom, Fullscreen, Thumbnails]}
      zoom={{ maxZoomPixelRatio: 3 }}
      carousel={{ finite: true }}
      thumbnails={{ border: 0, borderRadius: 2, gap: 12, imageFit: 'cover' }}
      styles={{
        container: { backgroundColor: 'color-mix(in srgb, var(--deep) 97%, transparent)' },
        thumbnailsContainer: { backgroundColor: 'color-mix(in srgb, var(--deep) 97%, transparent)' },
      }}
    />
  );
}
