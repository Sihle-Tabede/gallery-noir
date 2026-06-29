import { Link } from "react-router-dom";
import { AtSign, Mail } from "lucide-react";
import { Newsletter } from "../ui/newsletter";
import styles from "../../styles/home/SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.siteFooter}>
      <div className={`container container--wide ${styles.siteFooter__inner}`}>
        <div className={styles.siteFooter__grid}>
          <div>
            <p className={styles.siteFooter__headline}>
              Let&apos;s make
              <br />
              something
              <span className="text-accent"> bold.</span>
            </p>
            <p className={styles.siteFooter__lead}>
              Original paintings, drawings and limited-run merch from the studio
              of Gallery Noir. Commissions and collector inquiries welcome.
            </p>
          </div>

          <div className={styles.siteFooter__column}>
            <h3 className={styles.siteFooter__title}>Explore</h3>
            <ul className={styles.siteFooter__list}>
              <li>
                <Link to="/gallery" className={styles.siteFooter__link}>
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className={styles.siteFooter__link}>
                  Original Works
                </Link>
              </li>
              <li>
                <Link to="/shop" className={styles.siteFooter__link}>
                  Merch Shop
                </Link>
              </li>
              <li>
                <Link to="/about" className={styles.siteFooter__link}>
                  About &amp; Vision
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerNewsletter}>
            <Newsletter variant="footer" />
          </div>

          <div className={styles.siteFooter__column}>
            <h3 className={styles.siteFooter__title}>Connect</h3>
            <ul className={styles.siteFooter__list}>
              <li>
                <a
                  href="mailto:studio@gallerynoir.art"
                  className={styles.siteFooter__link}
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
                  className={styles.siteFooter__link}
                >
                  <AtSign className="icon icon--sm" />
                  Gallery_Noir
                </a>
              </li>
              <li>
                <Link to="/contact" className={styles.siteFooter__link}>
                  Contact form
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.siteFooter__meta}>
          <p>© {new Date().getFullYear()} Gallery Noir. All works protected.</p>
          <p>Studio based in Pongola · Shipping worldwide</p>
        </div>
      </div>
    </footer>
  );
}
