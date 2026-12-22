import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { getArtworks, getLocalArtworks } from '../../api/services';
import { site } from '../../config/site';
import { useAsync } from '../../hooks/useAsync';
import { ArtworkDialog } from '../artwork/ArtworkDialog';
import { ImageLightbox } from '../ui/ImageLightbox';
import styles from './Hero.module.css';

const disciplines = ['Mixed-media portraiture', 'Narrative drawing', 'Places & memory', 'Studio editions'];
const SLIDE_MS = 6500;

/**
 * The hero's curated sequence, in order. `artwork` slides use the catalogue entry
 * (live data from the API when it answers); `photo` slides are installation views.
 */
const HERO_SLIDES = [
  { artwork: 'love-speaks' },
  { artwork: 'quiet-strength' },
  { artwork: 'i-am-sad-not-really' },
  { artwork: 'in-full-colour' },
  { artwork: 'sunlit-childhood' },
  {
    title: 'Gallery Installation 04',
    image: '/media/studio/installations/gallery-installation-04.webp',
    alt: `Works by ${site.artist} installed in a gallery`,
  },
  {
    title: 'Orange Wall Installation',
    image: '/media/studio/installations/orange-wall-installation.webp',
    alt: `Works by ${site.artist} hung on an orange gallery wall`,
  },
  {
    title: 'The Artist · Portrait Wall',
    image: '/media/studio/installations/gallery-visitor-portrait-wall.webp',
    alt: `${site.artist} in front of a wall of his portraits`,
  },
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Resolve the curated list against an artwork list; unknown slugs are skipped. */
const buildSlides = (artworks) =>
  HERO_SLIDES.flatMap((slide) => {
    if (!slide.artwork) return [{ ...slide, key: slide.image }];
    const work = artworks.find((item) => item.slug === slide.artwork);
    return work ? [{ key: work.slug, title: work.title, image: work.image, alt: `${work.title} by ${site.artist}`, work }] : [];
  });

const localSlides = buildSlides(getLocalArtworks());

async function loadSlides() {
  const live = buildSlides(await getArtworks());
  // If the API lacks some of these works, keep the bundled sequence intact.
  return live.length === localSlides.length ? live : localSlides;
}

export function Hero() {
  const { data: works } = useAsync(loadSlides, [], localSlides);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  // Slow cross-fade between the works; holds still on hover/focus and for reduced motion.
  useEffect(() => {
    if (works.length < 2 || paused || active || prefersReducedMotion()) return undefined;
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % works.length), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [works.length, paused, active]);

  const featured = works[current];

  return (
    <section className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={`eyebrow ${styles.reveal}`} style={{ '--delay': '0ms' }}>
            {site.artist} · {site.location}
          </p>
          <h1 className={styles.headline} aria-label="Art that refuses to whisper.">
            <span className={styles.line} aria-hidden="true"><span style={{ '--delay': '120ms' }}>Art that</span></span>
            <span className={styles.line} aria-hidden="true"><span style={{ '--delay': '240ms' }}>refuses to</span></span>
            <span className={styles.line} aria-hidden="true">
              <span style={{ '--delay': '360ms' }}>
                <em className={styles.accentWord}>
                  whisper.
                  <svg className={styles.scribble} viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                    <path pathLength="1" d="M4 16 C 60 6, 120 22, 180 12 S 270 8, 296 14" />
                  </svg>
                </em>
              </span>
            </span>
          </h1>
          <p className={`lead ${styles.lead} ${styles.reveal}`} style={{ '--delay': '600ms' }}>
            Mixed-media portraits and story-led drawings shaped in KwaZulu-Natal. Collect an
            original, or discover limited studio editions made from the work.
          </p>
          <div className={`${styles.actions} ${styles.reveal}`} style={{ '--delay': '760ms' }}>
            <Link to="/shop?dept=originals" className="button button--primary button--lg">
              View available works <LuArrowRight className="icon icon--sm" aria-hidden="true" />
            </Link>
            <Link to="/gallery" className="link-arrow">
              Enter the gallery <LuArrowRight className="icon icon--sm" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <figure
          className={styles.media}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className={styles.wall}>
            <div className={styles.drift}>
              {works.map((slide, index) => (
                <img
                  key={slide.key}
                  src={slide.image}
                  alt={index === current ? slide.alt : ''}
                  aria-hidden={index !== current}
                  className={`${styles.work} ${index === current ? styles.workActive : ''}`}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              ))}
            </div>
          </div>

          {featured && (
            <figcaption className={styles.featured}>
              <div className={styles.featuredText}>
                <span className={styles.featuredLabel}>
                  {!featured.work ? 'In the gallery' : featured.work.is_available ? 'Featured original' : 'From the collection'}
                </span>
                <span className={styles.featuredTitle}>{featured.title}</span>
                <span className={styles.featuredMeta}>
                  {featured.work
                    ? `${featured.work.medium}${featured.work.is_available && featured.work.price ? ` · ${featured.work.price}` : ''}`
                    : 'Installation view'}
                </span>
              </div>
              {featured.work ? (
                <button type="button" className="link-arrow" onClick={() => setActive(featured.work)}>
                  View <LuArrowRight className="icon icon--sm" aria-hidden="true" />
                </button>
              ) : (
                <Link to="/gallery" className="link-arrow">
                  Gallery <LuArrowRight className="icon icon--sm" aria-hidden="true" />
                </Link>
              )}
              {works.length > 1 && (
                <div className={styles.progress} aria-hidden="true">
                  {works.map((slide, index) => (
                    <span key={slide.key} className={`${styles.tick} ${index === current ? styles.tickActive : ''}`} />
                  ))}
                </div>
              )}
            </figcaption>
          )}
        </figure>
      </div>

      <div className={styles.strip}>
        <div className={styles.marquee}>
          {[0, 1].map((copy) => (
            <ul key={copy} className={styles.disciplines} aria-hidden={copy === 1}>
              {[...disciplines, ...disciplines].map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <ArtworkDialog
        artwork={active}
        onClose={() => setActive(null)}
        onViewFullScreen={(work) => {
          setActive(null);
          setLightbox(work);
        }}
      />
      <ImageLightbox
        slides={lightbox ? [{ src: lightbox.image, alt: lightbox.title }] : []}
        index={lightbox ? 0 : null}
        onClose={() => setLightbox(null)}
      />
    </section>
  );
}
