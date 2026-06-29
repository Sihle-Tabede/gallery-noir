import { useState } from 'react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { GalleryGrid } from '../../components/ui/gallery-grid';
import { artworks } from '../../lib/data';
import styles from '../../styles/app/GalleryPage.module.css';

const statusOptions = ['All', 'available', 'sold'];

export default function GalleryPage() {
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredArtworks =
    statusFilter === 'All'
      ? artworks
      : artworks.filter((art) => art.status === statusFilter);

  return (
    <>
      <SEO
        title="Gallery – Paintings & Drawings"
        description="Explore the full collection of original paintings and drawings by Mncedisi Simelane. Available works for purchase directly from the studio."
        url="https://gallery-noir.art/gallery"
      />
      <div className={styles.galleryPage}>
        <PageHeader
          eyebrow="The gallery"
          title="Paintings & drawings"
          description="A living archive of recent work. Tap any piece to see the details, dimensions, and how to acquire it."
        />

        <div className="container container--wide">
          {/* Status filter bar */}
          <div className={styles.galleryPage__filterBar}>
            <span className={styles.galleryPage__filterLabel}>Status</span>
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

          {/* Gallery grid – internal category filter still works */}
          <GalleryGrid artworks={filteredArtworks} />
        </div>
      </div>
    </>
  );
}