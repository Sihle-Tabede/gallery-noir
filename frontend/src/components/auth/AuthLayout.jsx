import { site } from '../../config/site';
import { Logo } from '../layout/Logo';
import styles from './Auth.module.css';

/** Split-screen frame for sign-in, sign-up and recovery: studio image beside the form. */
export function AuthLayout({ eyebrow, title, description, children }) {
  return (
    <div className={styles.layout}>
      <aside className={styles.visual} aria-hidden="true">
        <img src="/media/studio/artist/artist-at-home-studio.webp" alt="" />
        <div className={styles.visualCaption}>
          <p className={`label ${styles.visualBrand}`}>
            <Logo className={styles.visualMark} />
            {site.name}
          </p>
          <p className={styles.visualQuote}>“Bold, alive, and a little unresolved.”</p>
        </div>
      </aside>

      <div className={styles.panel}>
        <div className={styles.panelInner}>
          <div className={styles.intro}>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="h1">{title}</h1>
            {description && <p className="lead">{description}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
