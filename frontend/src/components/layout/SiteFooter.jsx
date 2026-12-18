import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { primaryNav, site } from '../../config/site';
import tabexaLogo from '../../assets/tabexa-technologies.webp';
import { CollectorListForm } from './CollectorListForm';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={`tone-deep ${styles.footer}`}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.intro}>
            <p className="h2">
              Art for spaces that expect <em>more.</em>
            </p>
            <Link to="/contact" className="link-arrow">
              Start a conversation <ArrowRight className="icon icon--sm" aria-hidden="true" />
            </Link>
          </div>

          <div className={styles.columns}>
            <div>
              <h2 className="label">Explore</h2>
              <ul className={styles.list}>
                {primaryNav.map((link) => (
                  <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="label">Studio</h2>
              <ul className={styles.list}>
                <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
                <li><a href={site.instagram.url} target="_blank" rel="noreferrer">Instagram {site.instagram.handle}</a></li>
                <li className="muted">{site.location}</li>
                <li className="muted">Visits by appointment</li>
              </ul>
            </div>

            <div className={styles.newsletter}>
              <h2 className="label">Collector notes</h2>
              <p className="meta">New-work previews and exhibition notes, sent occasionally.</p>
              <CollectorListForm />
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} {site.name} · {site.artist} · Worldwide collector support · <Link to="/privacy">Privacy</Link></p>
          <p className={styles.credit}>
            <span>Developed by</span>
            <span className={styles.creditBadge}>
              <img src={tabexaLogo} alt="TABEXA Technologies" width="400" height="217" loading="lazy" decoding="async" />
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
