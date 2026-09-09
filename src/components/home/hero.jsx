import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { toMediaUrl } from '../../api/client';
import styles from '../../styles/home/Hero.module.css';

export function Hero() {
  return (
    <section className={`${styles.hero} section--divider`}>
      <div className={`container container--wide ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <div className={styles.heroIndex} aria-hidden="true">01 / Studio</div>
          <p className={styles.heroBadge}>Mncedisi Simelane · Pongola, South Africa</p>
          <h1 className="hero__title">
            Art that refuses
            <br />
            to <span className="text-accent">whisper.</span>
          </h1>
          <p className={styles.heroLead}>
            Mixed-media portraits and story-led drawings shaped in KwaZulu-Natal. Collect
            an original or discover limited studio editions made from the work.
          </p>
          <div className={styles.heroActions}>
            <Link
              to="/marketplace"
              className="button button--default button--lg"
            >
              View available works
              <ArrowUpRight className="icon icon--sm" />
            </Link>
            <Link
              to="/gallery"
              className={`button button--outline button--lg ${styles.heroShopButton}`}
            >
              Enter the gallery
            </Link>
          </div>
        </div>

        <div className={styles.heroMedia}>
          <div className={`media-frame media-frame--portrait ${styles.heroFrame}`}>
            <img
              src={toMediaUrl('/media/studio/artist/artist-above-pongola-portrait.webp')}
              alt="Mncedisi Simelane presenting a framed portrait above Pongola"
              className="media-frame__image"
              fetchPriority="high"
            />
          </div>
          <div className={styles.heroCaption}>
            <p className={styles.heroCaptionTitle}>Inside the practice</p>
            <p className={styles.heroCaptionMeta}>Pongola studio · 2026</p>
          </div>
        </div>
      </div>
    </section>
  );
}
