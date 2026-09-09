import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogIn, UserRound, Heart, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import styles from '../../styles/home/SiteHeader.module.css';

const links = [
  { href: '/gallery', label: 'Gallery' },
  { href: '/marketplace', label: 'Available works' },
  { href: '/shop', label: 'Editions' },
  { href: '/about', label: 'Artist' },
  { href: '/blog', label: 'Journal' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const location = useLocation();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  const accountLabel = user?.full_name?.split(' ')[0] || user?.name?.split(' ')[0] || 'Account';

  return (
    <header className={styles.siteHeader}>
      <a href="#main-content" className={styles.skipLink}>Skip to content</a>
      <div className={`container container--wide ${styles.siteHeader__inner}`}>
        <Link to="/" className={styles.siteHeader__brand} aria-label="Gallery Noir home">
          <span className={styles.siteHeader__brandMark}>GN</span>
          <span className={styles.siteHeader__brandName}>Gallery Noir</span>
          <span className={styles.siteHeader__brandMeta}>Pongola · ZA</span>
        </Link>

        <nav className={styles.siteHeader__nav} aria-label="Primary navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={`${styles.siteHeader__link} ${isActive(link.href) ? styles.isActive : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.siteHeader__actions}>
          {user && <Link to="/wishlist" className={styles.accountButton} aria-label="My wishlist"><Heart size={19} /></Link>}
          {!loading && (user ? (
            <Link to="/account" className={styles.accountButton}>
              <span>{accountLabel}</span>
              <UserRound className="icon icon--sm" aria-hidden="true" />
            </Link>
          ) : (
            <Link to="/login" className={styles.accountButton}>
              <span>Sign in</span>
              <LogIn className="icon icon--sm" aria-hidden="true" />
            </Link>
          ))}

          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className={styles.siteHeader__toggle}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="icon icon--md" /> : <Menu className="icon icon--md" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-navigation" className={styles.siteHeader__mobile} aria-label="Mobile navigation">
          <div className={`container container--wide ${styles.siteHeader__mobileInner}`}>
            {links.map((link, index) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={`${styles.siteHeader__mobileLink} ${isActive(link.href) ? styles.isActive : ''}`}
              >
                <span>0{index + 1}</span>
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
