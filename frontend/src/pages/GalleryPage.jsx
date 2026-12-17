import { getArtworks } from '../api/services';
import { ArtworkGrid } from '../components/artwork/ArtworkGrid';
import { PageHeader } from '../components/layout/PageHeader';
import { FilterChips } from '../components/ui/FilterChips';
import { LoadingState } from '../components/ui/LoadingState';
import { MediaArchive } from '../components/ui/MediaArchive';
import { Seo } from '../components/ui/Seo';
import { Toolbar } from '../components/ui/Toolbar';
import { studioMedia } from '../data/media-library';
import { useArtworkFilters } from '../hooks/useArtworkFilters';
import { useAsync } from '../hooks/useAsync';
import { pluralize } from '../lib/format';

const archiveFilters = [
  { value: 'all', label: 'All' },
  { value: 'artist', label: 'Artist' },
  { value: 'exhibitions', label: 'Exhibitions' },
  { value: 'installations', label: 'Installations' },
  { value: 'process', label: 'Process' },
  { value: 'editorial', label: 'Editorial' },
];

export default function GalleryPage() {
  const { data: artworks, loading } = useAsync(getArtworks, [], []);
  const filters = useArtworkFilters(artworks);

  return (
    <>
      <Seo
        title="Gallery"
        description="Explore original works, studio installations, exhibition moments and the visual archive of Gallery Noir by Mncedisi Simelane."
      />
      <PageHeader
        eyebrow="The gallery"
        title="Works & studio archive"
        description="A living archive of portraits, narrative drawings, installations and exhibition moments. Open any work to see its details and collection status."
      />

      <Toolbar count={loading ? null : pluralize(filters.filtered.length, 'work')}>
        <FilterChips {...filters.medium} />
        <FilterChips {...filters.status} />
      </Toolbar>

      <div className="container section--tight">
        {loading ? (
          <LoadingState message="Opening the archive…" />
        ) : filters.filtered.length ? (
          <ArtworkGrid artworks={filters.filtered} eagerCount={4} />
        ) : (
          <div className="empty-state">
            <p className="muted">No works match these filters.</p>
            <button type="button" className="button button--outline button--sm" onClick={filters.reset}>Clear filters</button>
          </div>
        )}
      </div>

      <MediaArchive
        id="studio-archive"
        eyebrow="Behind the work"
        title="The studio archive"
        description="Exhibition views, installations, process details and portraits of the artist, catalogued as part of the same evolving practice."
        filters={archiveFilters}
        items={studioMedia}
      />
    </>
  );
}
