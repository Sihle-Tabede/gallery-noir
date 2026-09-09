import styles from '../../styles/home/VisionStrip.module.css';
import { toMediaUrl } from '../../api/client';

export function VisionStrip() {
  return (
    <section className={styles.visionStrip}>
      <div className={`container container--wide ${styles.visionStrip__grid}`}>
        <div className={`media-frame ${styles.visionStrip__media}`}>
          <img
            src={toMediaUrl('/media/studio/artist/artist-above-pongola-landscape.webp')}
            alt="Mncedisi Simelane presenting a framed work in the landscape above Pongola"
            className={styles.visionStrip__image}
          />
          <div className={styles.visionStrip__overlay} />
        </div>
        <div className={styles.visionStrip__content}>
          <p className="eyebrow">The vision</p>
          <blockquote className={styles.visionStrip__quote}>
            &ldquo;I want the work to feel like a held breath let go — color
            doing what words can&apos;t.&rdquo;
          </blockquote>
          <p className={styles.visionStrip__lead}>
            Each work begins with a person, a remembered place, or a small moment of
            childhood. Ink, charcoal and colour keep the image open and alive; the studio
            editions carry that same character into everyday life.
          </p>
        </div>
      </div>
    </section>
  );
}
