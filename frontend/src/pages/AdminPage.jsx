import { Link, useSearchParams } from 'react-router-dom';
import { LuArrowUpRight, LuBookOpen, LuInbox, LuLayoutDashboard, LuPackage, LuPalette, LuShirt } from 'react-icons/lu';
import { adminArtworks, adminJournal, adminProducts } from '../api/admin';
import { CatalogueManager } from '../components/admin/CatalogueManager';
import { Inbox } from '../components/admin/Inbox';
import { Orders } from '../components/admin/Orders';
import { Overview } from '../components/admin/Overview';
import { artworkFields, journalFields, productFields } from '../components/admin/fields';
import { Seo } from '../components/ui/Seo';
import { formatDate, formatPrice } from '../lib/format';
import styles from '../components/admin/Admin.module.css';

const STATUS = { available: 'Available', sold: 'Sold', private: 'Hidden' };

const sections = [
  { id: 'overview', label: 'Overview', icon: LuLayoutDashboard, element: <Overview /> },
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
    <section className="container section">
      <Seo title="Studio admin" noindex />
      <header className={styles.header}>
        <p className="eyebrow">Studio admin</p>
        <h1 className="h2">{active.id === 'overview' ? 'Today in the studio.' : active.label}</h1>
      </header>
      <div className={styles.layout}>
        <nav aria-label="Studio admin" className={styles.tabs}>
          {sections.map(({ id, label, icon: Icon }) => (
            <Link key={id} to={`?section=${id}`} className="icon-text" aria-current={active.id === id ? 'page' : undefined}>
              <Icon className="icon icon--sm" aria-hidden="true" />{label}
            </Link>
          ))}
          <Link to="/" className={`icon-text ${styles.tabsExit}`}>
            <LuArrowUpRight className="icon icon--sm" aria-hidden="true" />View the site
          </Link>
        </nav>
        <div className={styles.panel}>{active.element}</div>
      </div>
    </section>
  );
}
