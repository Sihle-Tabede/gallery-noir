import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LuHeart, LuMail, LuMenu, LuShoppingBag, LuUserRound, LuX } from 'react-icons/lu';
import { FaInstagram } from 'react-icons/fa6';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { primaryNav, site } from '../../config/site';
import { padIndex } from '../../lib/format';
import { Logo } from './Logo';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  const { pathname } = useLocation();
  const { user, loading } = useAuth();
  const { count } = useWishlist();
  const cart = useCart();
  const [scrolled, setScrolled] = useState(false);
  // The menu remembers the route it was opened on, so navigating closes it.
  const [menuPath, setMenuPath] = useState(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => event.key === 'Escape' && setMenuPath(null);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const firstName = user?.full_name?.split(' ')[0] || 'Account';

  return (
    <header className={clsx(styles.header, (scrolled || menuOpen) && styles.solid)}>
      <div className={`container ${styles.bar}`}>
        <Link to="/" className={styles.brand} aria-label={`${site.name} home`}>
          <Logo className={styles.mark} />
          <span className={styles.wordmark}>{site.name}</span>
          <span className={styles.brandMeta}>{site.locationShort}</span>
        </Link>

        <nav className={styles.nav} aria-label="Primary">
          {primaryNav.map((link) => (
            <NavLink key={link.to} to={link.to} className={styles.navLink}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          {user && (
            <Link to="/wishlist" className={styles.iconLink} aria-label={`Wishlist, ${count} saved`}>
              <LuHeart className="icon" aria-hidden="true" />
              {count > 0 && <span className={styles.count}>{count}</span>}
            </Link>
          )}
          <button
            type="button"
            className={styles.iconLink}
            onClick={() => cart.setOpen(true)}
            aria-label={`Cart, ${cart.count} ${cart.count === 1 ? 'item' : 'items'}`}
          >
            <LuShoppingBag className="icon" aria-hidden="true" />
            {cart.count > 0 && <span className={styles.count}>{cart.count}</span>}
          </button>
          {!loading && (
            <Link to={user ? '/account' : '/login'} className={styles.account}>
              <LuUserRound className="icon icon--sm" aria-hidden="true" />
              <span>{user ? firstName : 'Sign in'}</span>
            </Link>
          )}
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <LuX className="icon" /> : <LuMenu className="icon" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" className={styles.mobileMenu} aria-label="Mobile">
          <div className={`container ${styles.mobileInner}`}>
            {primaryNav.map((link, index) => (
              <NavLink key={link.to} to={link.to} className={styles.mobileLink} onClick={closeMenu}>
                <span className={styles.mobileIndex}>{padIndex(index + 1)}</span>
                {link.label}
              </NavLink>
            ))}
            <div className={styles.mobileFooter}>
              <a className="icon-text" href={`mailto:${site.email}`}><LuMail className="icon icon--sm" aria-hidden="true" />{site.email}</a>
              <a className="icon-text" href={site.instagram.url} target="_blank" rel="noreferrer">
                <FaInstagram className="icon icon--sm icon--brand" aria-hidden="true" /><span className="sr-only">Instagram</span>{site.instagram.handle}
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
