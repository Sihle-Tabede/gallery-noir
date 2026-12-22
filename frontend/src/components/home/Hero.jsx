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
 * (live data from the API when it answers); other slides are photographs with their own caption.
 */
// Photo slides share one caption ("Inside the practice"), linking to the artist page.
const PRACTICE = { label: 'Inside the practice', meta: 'Pongola, KwaZulu-Natal', link: { to: '/about', label: 'The artist' } };

const HERO_SLIDES = [
  {
    ...PRACTICE,
    title: 'Above Pongola · Standing',
    image: '/media/studio/artist/artist-above-pongola-standing.webp',
    alt: `${site.artist} standing on a rock above Pongola, smiling at a framed portrait he holds up against a pale sky`,
  },
  {
    ...PRACTICE,
    title: 'Above Pongola · Landscape',
    image: '/media/studio/artist/artist-above-pongola-landscape.webp',
    alt: `${site.artist}, seen from behind on a boulder, holding up a framed portrait of a child over the town of Pongola below`,
  },
  {
    ...PRACTICE,
    title: 'Above Pongola · Seated',
    image: '/media/studio/artist/artist-above-pongola-seated.webp',
    alt: `${site.artist} seated on a boulder above Pongola, studying a framed portrait of a child, the town spread out below`,
  },
  {
    ...PRACTICE,
    title: 'Above Pongola · Framed Work',
    image: '/media/studio/artist/artist-above-pongola-framed-work.webp',
    alt: `${site.artist} sitting on a rock above Pongola, holding a framed portrait of a child out at arm’s length, green hills behind`,
  },
  {
    ...PRACTICE,
    title: 'Above Pongola · Portrait',
    image: '/media/studio/artist/artist-above-pongola-portrait.webp',
    alt: `${site.artist} seated on a rock above Pongola, looking at the camera beside a framed portrait of a child`,
  },
  {
    ...PRACTICE,
    title: 'Above Pongola · Wide View',
    image: '/media/studio/artist/artist-above-pongola-wide-view.webp',
    alt: `${site.artist} relaxing on a boulder above Pongola, a framed portrait of a child propped beside him, green hills behind`,
  },
  {
    ...PRACTICE,
    title: 'Above Pongola · Holding Work',
    image: '/media/studio/artist/artist-above-pongola-holding-work.webp',
    alt: `${site.artist} standing on a boulder above Pongola, holding a framed portrait of a child, the hills and town behind`,
  },
  {
    ...PRACTICE,
    title: 'Framed Work Above Pongola',
    image: '/media/studio/artist/framed-work-above-pongola.webp',
    alt: `A framed portrait of a child in bright yellow and blue, held up by ${site.artist} above Pongola, the town below`,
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
                  {!featured.work ? (featured.label || 'In the gallery') : featured.work.is_available ? 'Featured original' : 'From the collection'}
                </span>
                <span className={styles.featuredTitle}>{featured.title}</span>
                <span className={styles.featuredMeta}>
                  {featured.work
                    ? `${featured.work.medium}${featured.work.is_available && featured.work.price ? ` · ${featured.work.price}` : ''}`
                    : (featured.meta || 'Installation view')}
                </span>
              </div>
              {featured.work ? (
                <button type="button" className="link-arrow" onClick={() => setActive(featured.work)}>
                  View <LuArrowRight className="icon icon--sm" aria-hidden="true" />
                </button>
              ) : (
                <Link to={featured.link?.to || '/gallery'} className="link-arrow">
                  {featured.link?.label || 'Gallery'} <LuArrowRight className="icon icon--sm" aria-hidden="true" />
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
