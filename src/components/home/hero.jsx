import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import styles from '../../styles/home/Hero.module.css';

export function Hero() {
  return (
    <section className={`${styles.hero} section--divider`}>
      <div className={`container container--wide ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <p className={styles.heroBadge}>
            Contemporary artist · Pongola, South Africa
          </p>
          <h1 className="hero__title">
            Paint loud.
            <br />
            Draw <span className="text-accent">honest.</span>
          </h1>
          <p className={styles.heroLead}>
            I&apos;m Mncedisi Simelane. I make bold, gestural paintings and drawings —
            and turn them into wearable, limited-run pieces. Originals and merch,
            straight from the studio.
          </p>
          <div className={styles.heroActions}>
            {/* ✅ CHANGED: Now links to /register */}
            <Link
              to="/register"
              className="button button--default button--lg"
            >
              Join Gallery Noir
              <ArrowUpRight className="icon icon--sm" />
            </Link>
            <Link
              to="/shop"
              className={`button button--outline button--lg ${styles.heroShopButton}`}
            >
              Shop merch
            </Link>
          </div>
        </div>

        <div className={styles.heroMedia}>
          <div className={`media-frame media-frame--portrait ${styles.heroFrame}`}>
            <img
              src="/the_artist/Artist_1.jpeg"
              alt="Studio portrait of the artist in front of an abstract canvas, capturing the hand-made energy of the practice"
              className="media-frame__image"
            />
          </div>
          <div className={styles.heroCaption}>
            <p className="section-title" style={{ fontSize: '1.2rem' }}>
              Gallery Noir
            </p>
            <p className="section-lead" style={{ fontSize: '0.8rem' }}>
              Studio portrait · 2026
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}