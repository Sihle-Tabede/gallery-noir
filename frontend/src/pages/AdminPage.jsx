import { Link, useSearchParams } from 'react-router-dom';
import { adminArtworks, adminProducts } from '../api/admin';
import { CatalogueManager } from '../components/admin/CatalogueManager';
import { Inbox } from '../components/admin/Inbox';
import { artworkFields, productFields } from '../components/admin/fields';
import { Seo } from '../components/ui/Seo';
import styles from '../components/admin/Admin.module.css';

const sections = [
  { id: 'inbox', label: 'Inbox', element: <Inbox /> },
  { id: 'artworks', label: 'Artworks', element: <CatalogueManager key="artworks" source={adminArtworks} fields={artworkFields} noun="artwork" /> },
  { id: 'editions', label: 'Studio editions', element: <CatalogueManager key="editions" source={adminProducts} fields={productFields} noun="edition" /> },
];

/** The studio's own area. Hiding it is only a courtesy: the API checks the admin role on every request. */
export default function AdminPage() {
  const [params] = useSearchParams();
  const active = sections.find((section) => section.id === params.get('section')) || sections[0];

  return (
    <section className="container container--medium section">
      <Seo title="Studio admin" noindex />
      <header className={styles.header}>
        <p className="eyebrow">Studio admin</p>
        <h1 className="h2">Run the gallery.</h1>
      </header>
      <nav aria-label="Studio admin" className={styles.tabs}>
        {sections.map(({ id, label }) => (
          <Link key={id} to={`?section=${id}`} aria-current={active.id === id ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      <div className={styles.panel}>{active.element}</div>
    </section>
  );
}
