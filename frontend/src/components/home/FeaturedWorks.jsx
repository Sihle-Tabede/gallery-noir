import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { getFeaturedArtworks } from '../../api/services';
import { useAsync } from '../../hooks/useAsync';
import { ArtworkGrid } from '../artwork/ArtworkGrid';
import { SectionHeading } from '../layout/SectionHeading';
import { LoadingState } from '../ui/LoadingState';

export function FeaturedWorks() {
  const { data: artworks, loading } = useAsync(() => getFeaturedArtworks(8), [], []);

  return (
    <section className="section">
      <div className="container">
        <SectionHeading eyebrow="Selected works" title="Recent paintings & drawings">
          <Link to="/gallery" className="link-arrow">
            View the full archive <LuArrowRight className="icon icon--sm" aria-hidden="true" />
          </Link>
        </SectionHeading>
        {loading ? <LoadingState message="Preparing the collection…" /> : <ArtworkGrid artworks={artworks} />}
      </div>
    </section>
  );
}
