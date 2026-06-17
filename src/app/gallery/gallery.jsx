import { PageHeader } from '../../components/home/page-header';
import { GalleryGrid } from '../../components/ui/gallery-grid';
import { artworks } from '../../lib/data';

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        eyebrow="The gallery"
        title="Paintings & drawings"
        description="A living archive of recent work. Tap any piece to see the details, dimensions, and how to acquire it."
      />
      <GalleryGrid artworks={artworks} />
    </>
  );
}