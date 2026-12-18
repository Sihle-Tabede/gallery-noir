import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { site } from '../../config/site';
import styles from './Hero.module.css';

const disciplines = ['Mixed-media portraiture', 'Narrative drawing', 'Places & memory', 'Studio editions'];

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className="eyebrow">{site.artist} · {site.location}</p>
          <h1 className="display">
            Art that refuses to <em>whisper.</em>
          </h1>
          <p className={`lead ${styles.lead}`}>
            Mixed-media portraits and story-led drawings shaped in KwaZulu-Natal. Collect an
            original, or discover limited studio editions made from the work.
          </p>
          <div className={styles.actions}>
            <Link to="/marketplace" className="button button--primary button--lg">
              View available works <LuArrowRight className="icon icon--sm" aria-hidden="true" />
            </Link>
            <Link to="/gallery" className="button button--outline button--lg">Enter the gallery</Link>
          </div>
        </div>

        <figure className={styles.media}>
          <div className={`frame ${styles.frame}`}>
            <img
              src="/media/studio/artist/artist-above-pongola-portrait.webp"
              alt={`${site.artist} presenting a framed portrait above Pongola`}
              fetchPriority="high"
            />
          </div>
          <figcaption className={styles.caption}>
            <span>Inside the practice</span>
            <span>Pongola studio</span>
          </figcaption>
        </figure>
      </div>

      <div className={styles.strip}>
        <ul className={`container ${styles.disciplines}`}>
          {disciplines.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
    </section>
  );
}
