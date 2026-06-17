import { Link } from 'react-router-dom';
import { AtSign, Mail } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container container--wide site-footer__inner">
        <div className="site-footer__grid">
          <div>
            <p className="site-footer__headline">
              Let&apos;s make
              <br />
              something
              <span className="text-accent"> bold.</span>
            </p>
            <p className="site-footer__lead">
              Original paintings, drawings and limited-run merch from the studio
              of Gallery Noir. Commissions and collector inquiries welcome.
            </p>
          </div>

          <div className="site-footer__column">
            <h3 className="site-footer__title">
              Explore
            </h3>
            <ul className="site-footer__list">
              <li>
                <Link to="/gallery" className="site-footer__link">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="site-footer__link">
                  Original Works
                </Link>
              </li>
              <li>
                <Link to="/shop" className="site-footer__link">
                  Merch Shop
                </Link>
              </li>
              <li>
                <Link to="/about" className="site-footer__link">
                  About &amp; Vision
                </Link>
              </li>
            </ul>
          </div>

          <div className="site-footer__column">
            <h3 className="site-footer__title">
              Connect
            </h3>
            <ul className="site-footer__list">
              <li>
                <a
                  href="mailto:studio@gallerynoir.art"
                  className="site-footer__link"
                >
                  <Mail className="icon icon--sm" />
                  studio@gallerynoir.art
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="site-footer__link"
                >
                  <AtSign className="icon icon--sm" />
                  Gallery_Noir
                </a>
              </li>
              <li>
                <Link to="/contact" className="site-footer__link">
                  Contact form
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__meta">
          <p>© {new Date().getFullYear()} Gallery Noir. All works protected.</p>
          <p>Studio based in Pongola · Shipping worldwide</p>
        </div>
      </div>
    </footer>
  );
}