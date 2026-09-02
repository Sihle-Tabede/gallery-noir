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
              Art for spaces
              <br />that expect <span className="text-accent">more.</span>
            </p>
            <p className={styles.siteFooter__lead}>
              Original paintings, works on paper and limited studio editions by
              Mncedisi Simelane.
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
                  Available works
                </Link>
              </li>
              <li>
                <Link to="/shop" className={styles.siteFooter__link}>
                  Studio editions
                </Link>
              </li>
              <li>
                <Link to="/about" className={styles.siteFooter__link}>
                  The artist
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerNewsletter}>
            <h3 className={styles.siteFooter__title}>Collector notes</h3>
            <p>Request new-work previews and exhibition notes from the studio.</p>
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
                  href="https://instagram.com/mncaerh_simelane"
                  target="_blank"
                  rel="noreferrer"
                  className={styles.siteFooter__link}
                >
                  <AtSign className="icon icon--sm" />
                  @mncaerh_simelane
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
          <p>© {new Date().getFullYear()} Gallery Noir · Mncedisi Simelane</p>
          <p>Pongola, KwaZulu-Natal · Worldwide collector support</p>
        </div>
      </div>
    </footer>
  );
}
