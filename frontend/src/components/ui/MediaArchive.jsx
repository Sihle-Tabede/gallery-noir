import { useMemo, useState } from 'react';
import { SectionHeading } from '../layout/SectionHeading';
import { FilterChips } from './FilterChips';
import { ImageLightbox } from './ImageLightbox';
import styles from './MediaArchive.module.css';

const PAGE_SIZE = 12;

/**
 * Filterable masonry of catalogued photographs (`{ path, title, category }`),
 * opened full screen on click and revealed a page at a time.
 */
export function MediaArchive({ id, eyebrow, title, description, filters, items }) {
  const [filter, setFilter] = useState('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const matching = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => item.category === filter)),
    [filter, items],
  );
  const visible = matching.slice(0, limit);

  const selectFilter = (value) => {
    setFilter(value);
    setLimit(PAGE_SIZE);
  };

  return (
    <section className="section section--bordered" aria-labelledby={id}>
      <div className="container">
        <SectionHeading id={id} eyebrow={eyebrow} title={title}>
          <p>{description}</p>
        </SectionHeading>

        <div className={styles.filters}>
          <FilterChips label={`Filter ${title.toLowerCase()}`} options={filters} value={filter} onChange={selectFilter} />
          <p className="toolbar__count">{matching.length} images</p>
        </div>

        <div className={styles.masonry}>
          {visible.map((item, index) => (
            <button
              key={item.path}
              type="button"
              className={`${styles.item} zoom-on-hover`}
              onClick={() => setLightboxIndex(index)}
            >
              <span className="frame">
                <img src={item.path} alt={item.title} loading="lazy" decoding="async" />
              </span>
              <span className={styles.caption}>
                <span>{item.title}</span>
                <span className="label">{item.category}</span>
              </span>
            </button>
          ))}
        </div>

        {limit < matching.length && (
          <div className={styles.more}>
            <button type="button" className="button button--outline" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
              Show more ({matching.length - limit} remaining)
            </button>
          </div>
        )}
      </div>

      <ImageLightbox
        slides={visible.map((item) => ({ src: item.path, alt: item.title }))}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </section>
  );
}
