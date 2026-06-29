import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import styles from '../../styles/ui/Breadcrumbs.module.css';

const routeLabels = {
  '/': 'Home',
  '/gallery': 'Gallery',
  '/marketplace': 'Marketplace',
  '/shop': 'Shop',
  '/about': 'About',
  '/contact': 'Contact',
};

export function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Don't show on home page
  if (pathnames.length === 0) return null;

  const breadcrumbs = pathnames.map((segment, index) => {
    const path = `/${pathnames.slice(0, index + 1).join('/')}`;
    const label = routeLabels[path] || segment.charAt(0).toUpperCase() + segment.slice(1);
    const isLast = index === pathnames.length - 1;
    return { path, label, isLast };
  });

  return (
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      <ol className={styles.breadcrumbList}>
        <li className={styles.breadcrumbItem}>
          <Link to="/" className={styles.breadcrumbLink}>
            <Home size={14} />
          </Link>
          <ChevronRight size={12} className={styles.breadcrumbSeparator} />
        </li>
        {breadcrumbs.map(({ path, label, isLast }) => (
          <li key={path} className={styles.breadcrumbItem}>
            {isLast ? (
              <span className={styles.breadcrumbCurrent}>{label}</span>
            ) : (
              <Link to={path} className={styles.breadcrumbLink}>
                {label}
              </Link>
            )}
            {!isLast && <ChevronRight size={12} className={styles.breadcrumbSeparator} />}
          </li>
        ))}
      </ol>
    </nav>
  );
}