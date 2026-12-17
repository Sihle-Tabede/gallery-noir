import styles from './PageHeader.module.css';

/** Standard page introduction: eyebrow, large title, optional lead and trailing slot. */
export function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="h1">{title}</h1>
        </div>
        {(description || children) && (
          <div className={styles.aside}>
            {description && <p className="lead">{description}</p>}
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
