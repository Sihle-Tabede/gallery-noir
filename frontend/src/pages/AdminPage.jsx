import { Link, useSearchParams } from 'react-router-dom';
import { LuBookOpen, LuInbox, LuPackage, LuPalette, LuShirt } from 'react-icons/lu';
import { adminArtworks, adminJournal, adminProducts } from '../api/admin';
import { CatalogueManager } from '../components/admin/CatalogueManager';
import { Inbox } from '../components/admin/Inbox';
import { Orders } from '../components/admin/Orders';
import { artworkFields, journalFields, productFields } from '../components/admin/fields';
import { Seo } from '../components/ui/Seo';
import { formatDate, formatPrice } from '../lib/format';
import styles from '../components/admin/Admin.module.css';

const STATUS = { available: 'Available', sold: 'Sold', private: 'Hidden' };

const sections = [
  { id: 'orders', label: 'Orders', icon: LuPackage, element: <Orders /> },
  { id: 'inbox', label: 'Inbox', icon: LuInbox, element: <Inbox /> },
  {
    id: 'artworks',
    label: 'Artworks',
    icon: LuPalette,
    element: (
      <CatalogueManager
        key="artworks"
        source={adminArtworks}
        fields={artworkFields}
        noun="artwork"
        describe={(work) => `${STATUS[work.status]} · ${formatPrice(work.price)}`}
      />
    ),
  },
  {
    id: 'editions',
    label: 'Merch',
    icon: LuShirt,
    element: (
      <CatalogueManager
        key="editions"
        source={adminProducts}
        fields={productFields}
        noun="edition"
        describe={(edition) => `${edition.stock} in stock · ${formatPrice(edition.price)}`}
        viewPath={(edition) => `/shop/${edition.slug}`}
      />
    ),
  },
  {
    id: 'journal',
    label: 'Journal',
    icon: LuBookOpen,
    element: (
      <CatalogueManager
        key="journal"
        source={adminJournal}
        fields={journalFields}
        noun="journal entry"
        plural="journal entries"
        describe={(post) => (post.status === 'draft' ? 'Draft' : `Published ${formatDate(post.published_at)}`)}
        viewPath={(post) => `/blog/${post.slug}`}
      />
    ),
  },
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
        {sections.map(({ id, label, icon: Icon }) => (
          <Link key={id} to={`?section=${id}`} className="icon-text" aria-current={active.id === id ? 'page' : undefined}>
            <Icon className="icon icon--sm" aria-hidden="true" />{label}
          </Link>
        ))}
      </nav>
      <div className={styles.panel}>{active.element}</div>
    </section>
  );
}
