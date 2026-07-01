import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import styles from '../../styles/home/SiteHeader.module.css';

const links = [
  { href: '/about', label: 'About' },
  { href: '/shop', label: 'Shop' },
  { href: '/marketplace', label: 'Originals' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/blog', label: 'Journal' },    // ✅ ADD THIS
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <header className={styles.siteHeader}>
      <div className={`container container--wide ${styles.siteHeader__inner}`}>
        <Link to="/" className={styles.siteHeader__brand} onClick={() => setOpen(false)}>
          GALLERY NOIR<span>.</span>
        </Link>

        <nav className={styles.siteHeader__nav} aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`${styles.siteHeader__link} ${isActive(link.href) ? styles.isActive : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`button button--ghost button--icon ${styles.siteHeader__toggle}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="icon icon--md" /> : <Menu className="icon icon--md" />}
        </button>
      </div>

      {open && (
        <nav className={styles.siteHeader__mobile} aria-label="Primary mobile">
          <div className={`container container--wide ${styles.siteHeader__mobileInner}`}>
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setOpen(false)}
                className={`${styles.siteHeader__link} ${styles.siteHeader__mobileLink} ${
                  isActive(link.href) ? styles.isActive : ''
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}