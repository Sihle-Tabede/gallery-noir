import { useEffect, useState } from 'react';
import { site } from '../../config/site';
import { Logo } from '../layout/Logo';
import styles from './Auth.module.css';

/** Works and installation views that rotate beside the sign-in, sign-up and recovery forms. */
const SLIDES = [
  { src: '/media/studio/installations/gallery-installation-04.webp', title: 'Gallery Installation', label: 'In the gallery' },
  { src: '/media/studio/installations/hope-portrait-room-mockup.webp', title: 'Hope Portrait', label: 'Room view' },
  { src: '/media/artworks/narratives/love-and-knowledge.webp', title: 'Love and Knowledge', label: 'Narrative drawing' },
  { src: '/media/artworks/portraits/butterfly-of-hope.webp', title: 'Butterfly of Hope', label: 'Portrait' },
  { src: '/media/artworks/portraits/love-speaks.webp', title: 'Love Speaks', label: 'Portrait' },
  { src: '/media/artworks/portraits/quiet-strength.webp', title: 'Quiet Strength', label: 'Portrait' },
  { src: '/media/artworks/portraits/i-am-sad-not-really.webp', title: 'I Am Sad, Not Really', label: 'Portrait' },
];
const SLIDE_MS = 6000;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Split-screen frame for sign-in, sign-up and recovery: a rotating wall of work beside the form. */
export function AuthLayout({ eyebrow, title, description, children }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % SLIDES.length), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, []);

  const slide = SLIDES[current];

  return (
    <div className={styles.layout}>
      <aside className={styles.visual} aria-hidden="true">
        <div className={styles.wall}>
          {SLIDES.map((item, index) => (
            <img
              key={item.src}
              src={item.src}
              alt=""
              className={`${styles.work} ${index === current ? styles.workActive : ''}`}
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          ))}
        </div>

        <div className={styles.visualCaption}>
          <p className={`label ${styles.visualBrand}`}>
            <Logo className={styles.visualMark} />
            {site.name}
          </p>
          <p className={styles.visualQuote}>“Bold, alive, and a little unresolved.”</p>
          <div className={styles.nowShowing}>
            <span key={slide.src} className={styles.nowShowingText}>
              <span className={styles.nowShowingLabel}>{slide.label}</span>
              <span className={styles.nowShowingTitle}>{slide.title}</span>
            </span>
            <span className={styles.ticks}>
              {SLIDES.map((item, index) => (
                <span key={item.src} className={`${styles.tick} ${index === current ? styles.tickActive : ''}`} />
              ))}
            </span>
          </div>
        </div>
      </aside>

      <div className={styles.panel}>
        <div className={styles.panelInner}>
          <div className={styles.intro}>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="h1">{title}</h1>
            {description && <p className="lead">{description}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
