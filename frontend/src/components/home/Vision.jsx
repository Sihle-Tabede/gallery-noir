import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { site } from '../../config/site';
import styles from './Vision.module.css';

export function Vision() {
  return (
    <section className="section tone-deep">
      <div className={`container ${styles.grid}`}>
        <div className={`frame ${styles.media}`}>
          <img
            src="/media/studio/artist/artist-above-pongola-landscape.webp"
            alt={`${site.artist} presenting a framed work in the landscape above Pongola`}
            loading="lazy"
          />
        </div>
        <div className={styles.content}>
          <p className="eyebrow">The vision</p>
          <blockquote className={styles.quote}>
            “I want the work to feel like a held breath let go — colour doing what words can’t.”
          </blockquote>
          <p className="muted">
            Each work begins with a person, a remembered place, or a small moment of childhood.
            Ink, charcoal and colour keep the image open and alive; the studio editions carry that
            same character into everyday life.
          </p>
          <Link to="/about" className="link-arrow">
            About the artist <LuArrowRight className="icon icon--sm" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
