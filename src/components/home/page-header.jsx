import styles from '../../styles/home/PageHeader.module.css';

export function PageHeader({ eyebrow, title, description }) {
  return (
    <header className={`section--divider ${styles.pageHeader}`}>
      <div className={`container container--wide ${styles.pageHeader__inner}`}>
        <p className={`eyebrow ${styles.pageHeader__eyebrow}`}>{eyebrow}</p>
        <h1 className={styles.pageHeader__title}>{title}</h1>
        {description && <p className={styles.pageHeader__description}>{description}</p>}
      </div>
    </header>
  );
}