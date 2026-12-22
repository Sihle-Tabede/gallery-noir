import { Link } from 'react-router-dom';
import { FaInstagram } from 'react-icons/fa6';
import { LuArrowRight, LuArrowUp, LuCalendarDays, LuClock, LuMail, LuMapPin } from 'react-icons/lu';
import { getLocalArtworks } from '../../api/services';
import { primaryNav, site } from '../../config/site';
import tabexaLogo from '../../assets/tabexa-technologies.webp';
import { CollectorListForm } from './CollectorListForm';
import { Logo } from './Logo';
import styles from './SiteFooter.module.css';

// A small wall of works signs off every page (bundled catalogue: no request needed):
// available originals first, topped up with the rest of the collection.
const WALL = [...getLocalArtworks()].sort((a, b) => Number(b.is_available) - Number(a.is_available)).slice(0, 6);

const SHOP_LINKS = [
  { to: '/shop?dept=originals', label: 'Originals' },
  { to: '/shop?dept=tshirts', label: 'T-shirts' },
  { to: '/shop?dept=bags', label: 'Bags' },
  { to: '/wishlist', label: 'Saved works' },
];

const COLLECTOR_LINKS = [
  { to: '/account', label: 'My account' },
  { to: '/account?section=orders', label: 'Track an order' },
  { to: '/contact', label: 'Commissions & questions' },
  { to: '/privacy', label: 'Privacy' },
];

const scrollToTop = () => {
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
};

function LinkColumn({ title, links }) {
  return (
    <div>
      <h2 className="label">{title}</h2>
      <ul className={styles.list}>
        {links.map((link) => <li key={link.to}><Link to={link.to}>{link.label}</Link></li>)}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className={`tone-deep ${styles.footer}`}>
      <div className="container">
        {WALL.length > 0 && (
          <section className={styles.wall} aria-labelledby="footer-wall-title">
            <div className={styles.wallHead}>
              <h2 id="footer-wall-title" className="label">On the studio wall</h2>
              <Link to="/shop?dept=originals" className="link-arrow">
                All originals <LuArrowRight className="icon icon--sm" aria-hidden="true" />
              </Link>
            </div>
            <ul className={styles.wallGrid}>
              {WALL.map((work) => (
                <li key={work.slug}>
                  <Link to={`/shop?dept=originals&work=${work.slug}`} className={styles.wallItem}>
                    <img src={work.image} alt="" loading="lazy" decoding="async" />
                    <span className={styles.wallTitle}>{work.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className={styles.top}>
          <div className={styles.intro}>
            <p className="h2">
              Art for spaces that expect <em>more.</em>
            </p>
            <div className={styles.newsletter}>
              <h2 className="label">Collector notes</h2>
              <p className="meta">New-work previews and exhibition notes, sent occasionally. No spam, ever.</p>
              <CollectorListForm />
            </div>
          </div>

          <div className={styles.columns}>
            <LinkColumn title="Explore" links={primaryNav} />
            <LinkColumn title="Shop" links={SHOP_LINKS} />
            <LinkColumn title="Collectors" links={COLLECTOR_LINKS} />

            <div className={styles.studio}>
              <h2 className="label">Studio</h2>
              <ul className={styles.list}>
                <li><a className="icon-text" href={`mailto:${site.email}`}><LuMail className="icon icon--sm" aria-hidden="true" />Email the studio</a></li>
                <li>
                  <a className="icon-text" href={site.instagram.url} target="_blank" rel="noreferrer">
                    <FaInstagram className="icon icon--sm icon--brand" aria-hidden="true" /><span className="sr-only">Instagram</span>{site.instagram.handle}
                  </a>
                </li>
                <li className="muted"><span className="icon-text"><LuMapPin className="icon icon--sm" aria-hidden="true" />{site.location}</span></li>
                <li className="muted"><span className="icon-text"><LuCalendarDays className="icon icon--sm" aria-hidden="true" />Visits by appointment</span></li>
                <li className="muted"><span className="icon-text"><LuClock className="icon icon--sm" aria-hidden="true" />Replies {site.responseTime.toLowerCase()}</span></li>
              </ul>
            </div>
          </div>
        </div>

        {/* A quiet sign-off: present on every page, never louder than the content above it. */}
        <div className={styles.signoff}>
          <Link to="/" className={styles.wordmark} aria-label={`${site.name} home`}>
            <Logo className={styles.wordmarkLogo} />
            <span aria-hidden="true">{site.name}</span>
          </Link>
          <span className={styles.signoffRule} aria-hidden="true" />
          <span className={styles.signoffPlace}>{site.location}</span>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} {site.name} · {site.artist} · Worldwide collector support</p>
          <p className={styles.credit}>
            <span>Developed by</span>
            <img className={styles.creditLogo} src={tabexaLogo} alt="TABEXA Technologies" width="400" height="217" loading="lazy" decoding="async" />
          </p>
          <button type="button" className={styles.toTop} onClick={scrollToTop}>
            Back to top <LuArrowUp className="icon icon--sm" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
