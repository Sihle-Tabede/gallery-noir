import { Link } from 'react-router-dom';
import { FaInstagram } from 'react-icons/fa6';
import { LuArrowRight, LuCalendarDays, LuMail, LuMapPin } from 'react-icons/lu';
import { primaryNav, site } from '../../config/site';
import tabexaLogo from '../../assets/tabexa-technologies.webp';
import { CollectorListForm } from './CollectorListForm';
import { Logo } from './Logo';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={`tone-deep ${styles.footer}`}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.intro}>
            <Link to="/" className={styles.brand} aria-label={`${site.name} home`}>
              <Logo className={styles.brandMark} />
              <span className={styles.brandName}>{site.name}</span>
            </Link>
            <p className="h2">
              Art for spaces that expect <em>more.</em>
            </p>
            <Link to="/contact" className="link-arrow">
              Start a conversation <LuArrowRight className="icon icon--sm" aria-hidden="true" />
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
                <li><a className="icon-text" href={`mailto:${site.email}`}><LuMail className="icon icon--sm" aria-hidden="true" />{site.email}</a></li>
                <li>
                  <a className="icon-text" href={site.instagram.url} target="_blank" rel="noreferrer">
                    <FaInstagram className="icon icon--sm icon--brand" aria-hidden="true" /><span className="sr-only">Instagram</span>{site.instagram.handle}
                  </a>
                </li>
                <li className="muted"><span className="icon-text"><LuMapPin className="icon icon--sm" aria-hidden="true" />{site.location}</span></li>
                <li className="muted"><span className="icon-text"><LuCalendarDays className="icon icon--sm" aria-hidden="true" />Visits by appointment</span></li>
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
            <img className={styles.creditLogo} src={tabexaLogo} alt="TABEXA Technologies" width="400" height="217" loading="lazy" decoding="async" />
          </p>
        </div>
      </div>
    </footer>
  );
}
