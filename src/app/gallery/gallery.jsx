import { useMemo, useState } from 'react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { GalleryGrid } from '../../components/ui/gallery-grid';
import { ImageLightbox } from '../../components/ui/image-lightbox';
import { artworks } from '../../lib/data';
import { studioMedia } from '../../lib/media-library';
import styles from '../../styles/app/GalleryPage.module.css';

const statusOptions = ['All', 'available', 'sold'];
const archiveFilters = [
  { value: 'all', label: 'All studio imagery' },
  { value: 'artist', label: 'Artist' },
  { value: 'exhibitions', label: 'Exhibitions' },
  { value: 'installations', label: 'Installations' },
  { value: 'process', label: 'Process' },
  { value: 'editorial', label: 'Editorial' },
];

export default function GalleryPage() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [archiveFilter, setArchiveFilter] = useState('all');
  const [archiveLimit, setArchiveLimit] = useState(12);
  const [archiveIndex, setArchiveIndex] = useState(null);

  const filteredArtworks =
    statusFilter === 'All'
      ? artworks
      : artworks.filter((art) => art.status === statusFilter);

  const archiveItems = useMemo(
    () => archiveFilter === 'all'
      ? studioMedia
      : studioMedia.filter((item) => item.category === archiveFilter),
    [archiveFilter],
  );
  const visibleArchive = archiveItems.slice(0, archiveLimit);

  const selectArchiveFilter = (value) => {
    setArchiveFilter(value);
    setArchiveLimit(12);
  };

  return (
    <>
      <SEO
        title="Gallery"
        description="Explore original works, studio installations, exhibition moments, and the visual archive of Gallery Noir by Mncedisi Simelane."
        url="https://gallery-noir.art/gallery"
      />
      <div className={styles.galleryPage}>
        <PageHeader
          eyebrow="The gallery"
          title="Works & studio archive"
          description="A living archive of portraits, narrative drawings, installations, and exhibition moments. Open any original to see its details and collection status."
        />

        <div className="container container--wide">
          <div className={styles.galleryPage__filterBar}>
            <span className={styles.galleryPage__filterLabel}>Availability</span>
            {statusOptions.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className={`${styles.galleryPage__filterChip} ${
                  statusFilter === status ? styles.galleryPage__filterChipActive : ''
                }`}
              >
                {status === 'All' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
            <span className={styles.galleryPage__resultCount}>
              {filteredArtworks.length} {filteredArtworks.length === 1 ? 'piece' : 'pieces'}
            </span>
          </div>

          <GalleryGrid artworks={filteredArtworks} />

          <section className={styles.archiveSection} aria-labelledby="studio-archive-title">
            <div className={styles.archiveHeader}>
              <div>
                <p className="eyebrow">Behind the work</p>
                <h2 id="studio-archive-title" className="section-title">The studio archive</h2>
              </div>
              <p>
                Exhibition views, installations, process details, and portraits of the artist —
                catalogued as part of the same evolving practice.
              </p>
            </div>

            <div className={styles.archiveToolbar} aria-label="Filter studio archive">
              {archiveFilters.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => selectArchiveFilter(option.value)}
                  aria-pressed={archiveFilter === option.value}
                  className={`${styles.galleryPage__filterChip} ${
                    archiveFilter === option.value ? styles.galleryPage__filterChipActive : ''
                  }`}
                >
                  {option.label}
                </button>
              ))}
              <span className={styles.galleryPage__resultCount}>
                {archiveItems.length} {archiveItems.length === 1 ? 'image' : 'images'}
              </span>
            </div>

            <div className={styles.archiveGrid}>
              {visibleArchive.map((item, index) => (
                <button
                  key={item.path}
                  type="button"
                  className={styles.archiveCard}
                  onClick={() => setArchiveIndex(index)}
                  aria-label={`Open ${item.title}`}
                >
                  <span className={styles.archiveMedia}>
                    <img src={item.path} alt={item.title} loading="lazy" />
                  </span>
                  <span className={styles.archiveCaption}>
                    <span>{item.title}</span>
                    <span>{item.category}</span>
                  </span>
                </button>
              ))}
            </div>

            {archiveLimit < archiveItems.length && (
              <button
                type="button"
                className={`button button--outline ${styles.archiveLoadMore}`}
                onClick={() => setArchiveLimit((limit) => limit + 12)}
              >
                Show more from the archive
              </button>
            )}
          </section>
        </div>

        <ImageLightbox
          images={archiveItems.map((item) => item.path)}
          open={archiveIndex !== null}
          onClose={() => setArchiveIndex(null)}
          initialIndex={archiveIndex ?? 0}
        />
      </div>
    </>
  );
}
