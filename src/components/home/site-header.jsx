import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const links = [
  { href: '/gallery', label: 'Gallery' },
  { href: '/shop', label: 'Shop' },
  { href: '/marketplace', label: 'Originals' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container container--wide site-header__inner">
        <Link
          to="/"
          className="site-header__brand"
          onClick={() => setOpen(false)}
        >
          GALLERY NOIR
          <span>.</span>
        </Link>

        <nav className="site-header__nav" aria-label="Primary">
          {links.map((link) => {
            const active = location.pathname === link.href || location.pathname.startsWith(link.href + '/');
            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn('site-header__link', active && 'is-active')}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="button button--ghost button--icon site-header__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="icon icon--md" /> : <Menu className="icon icon--md" />}
        </button>
      </div>

      {open && (
        <nav className="site-header__mobile" aria-label="Primary mobile">
          <div className="container container--wide site-header__mobile-inner">
            {links.map((link) => {
              const active = location.pathname === link.href || location.pathname.startsWith(link.href + '/');
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setOpen(false)}
                  className={cn('site-header__link site-header__mobile-link', active && 'is-active')}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}