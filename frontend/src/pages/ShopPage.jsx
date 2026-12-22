import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LuArrowRight, LuAward, LuShieldCheck, LuTruck } from 'react-icons/lu';
import { getArtworks, getProducts } from '../api/services';
import { ArtworkDialog } from '../components/artwork/ArtworkDialog';
import { PageHeader } from '../components/layout/PageHeader';
import { SectionHeading } from '../components/layout/SectionHeading';
import { ShopCard } from '../components/shop/ShopCard';
import { FilterChips } from '../components/ui/FilterChips';
import { ImageLightbox } from '../components/ui/ImageLightbox';
import { LoadingState } from '../components/ui/LoadingState';
import { MediaArchive } from '../components/ui/MediaArchive';
import { Seo } from '../components/ui/Seo';
import { Toolbar } from '../components/ui/Toolbar';
import { STATUS_LABELS } from '../config/site';
import { merchMedia } from '../data/media-library';
import { useAsync } from '../hooks/useAsync';
import { capitalize, formatPrice, padIndex, pluralize } from '../lib/format';
import styles from './ShopPage.module.css';

/* ------------------------------------------------------------ Vocabulary */

const DEPARTMENTS = {
  originals: { label: 'Originals', blurb: 'One-of-a-kind paintings & drawings' },
  tshirts: { label: 'T-shirts', blurb: 'Portrait tees in small batches' },
  bags: { label: 'Bags', blurb: 'Canvas totes for every day' },
};

// Product types as the catalogue stores them, mapped to shop departments.
const PRODUCT_DEPARTMENT = { Apparel: 'tshirts', Accessories: 'bags' };

const ARTWORK_CATEGORY = { painting: 'Paintings', drawing: 'Drawings', 'mixed-media': 'Mixed media' };
const categoryLabel = (value) => ARTWORK_CATEGORY[value] || capitalize(String(value).replace(/-/g, ' '));

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

const AVAILABILITY = [
  { value: 'available', label: STATUS_LABELS.available },
  { value: 'all', label: 'All works' },
  { value: 'sold', label: STATUS_LABELS.sold },
];

const assurances = [
  { icon: LuAward, title: 'Signed & certified', text: 'Every original ships signed, with a certificate of authenticity.' },
  { icon: LuShieldCheck, title: 'Pay once confirmed', text: 'Nothing is charged online. The studio confirms your order, then sends payment details.' },
  { icon: LuTruck, title: 'Packed with care', text: 'Insured delivery for originals; merch printed in small batches and shipped nationwide.' },
];

const orderingSteps = [
  ['Add to cart', 'Choose an original, or a T-shirt or bag in your size and colour.'],
  ['Place your order request', 'Sign in and add your delivery details. The piece is reserved for you straight away.'],
  ['Confirm & pay', 'The studio confirms availability and delivery, then sends EFT details or a secure payment link.'],
  ['Receive', 'Your order is packed and shipped, and you can follow it from your account.'],
];

const archiveFilters = [
  { value: 'all', label: 'All' },
  { value: 'products', label: 'Product views' },
  { value: 'lifestyle', label: 'Campaign' },
  { value: 'process', label: 'Making' },
];

// Filter values that are the default are left out of the URL.
const PARAM_DEFAULTS = { dept: 'all', cat: 'all', avail: 'available', sort: 'featured' };

/* ------------------------------------------------------------ Data */

const loadShop = async () => {
  const [artworks, products] = await Promise.all([getArtworks(), getProducts()]);
  return { artworks, products };
};

const toItems = ({ artworks, products }) => [
  ...artworks.map((work, index) => ({
    key: `artwork-${work.slug}`,
    kind: 'artwork',
    department: 'originals',
    category: work.category,
    categoryLabel: categoryLabel(work.category),
    status: work.status,
    amount: work.amount,
    order: index,
    record: work,
  })),
  ...products.map((product, index) => ({
    key: `product-${product.slug}`,
    kind: 'product',
    department: PRODUCT_DEPARTMENT[product.type] || 'other',
    category: product.type,
    categoryLabel: DEPARTMENTS[PRODUCT_DEPARTMENT[product.type]]?.label.replace(/s$/, '') || product.type,
    status: product.stock > 0 ? 'available' : 'sold',
    amount: product.amount,
    order: artworks.length + index,
    record: product,
  })),
];

const byPrice = (direction) => (a, b) => {
  if (a.amount === null) return 1;
  if (b.amount === null) return -1;
  return direction * (a.amount - b.amount);
};

/* ------------------------------------------------------------ Page */

export default function ShopPage() {
  const { data, loading } = useAsync(loadShop, [], { artworks: [], products: [] });
  const [params, setParams] = useSearchParams();
  const [lightbox, setLightbox] = useState(null);

  const department = params.get('dept') || 'all';
  const category = params.get('cat') || 'all';
  const availability = params.get('avail') || 'available';
  const sort = params.get('sort') || 'featured';

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === PARAM_DEFAULTS[key]) next.delete(key);
      else next.set(key, value);
    });
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const items = useMemo(() => toItems(data), [data]);

  const departments = useMemo(() => {
    const present = new Set(items.map((item) => item.department));
    return Object.entries(DEPARTMENTS)
      .filter(([key]) => present.has(key))
      .map(([key, meta]) => {
        const members = items.filter((item) => item.department === key && item.status === 'available');
        const prices = members.map((item) => item.amount).filter((amount) => amount !== null);
        const cover = key === 'originals'
          ? data.artworks.find((work) => work.slug === 'love-speaks') || members[0]?.record
          : members[0]?.record;
        return { key, ...meta, count: members.length, from: prices.length ? Math.min(...prices) : null, image: cover?.image };
      });
  }, [items, data.artworks]);

  const categories = useMemo(() => {
    if (department !== 'originals') return [];
    const values = [...new Set(items.filter((item) => item.kind === 'artwork').map((item) => item.category))];
    return [{ value: 'all', label: 'All media' }, ...values.map((value) => ({ value, label: categoryLabel(value) }))];
  }, [items, department]);

  const visible = useMemo(() => {
    const filtered = items.filter((item) => {
      if (department !== 'all' && item.department !== department) return false;
      if (department === 'originals') {
        if (category !== 'all' && item.category !== category) return false;
        return availability === 'all' || item.status === availability;
      }
      // Everywhere else, only what can be bought right now.
      return item.status === 'available';
    });
    if (sort === 'price-asc') return [...filtered].sort(byPrice(1));
    if (sort === 'price-desc') return [...filtered].sort(byPrice(-1));
    return filtered;
  }, [items, department, category, availability, sort]);

  // `?work=slug` opens an original's details (used by links from the cart).
  const activeWork = data.artworks.find((work) => work.slug === params.get('work')) || null;
  const openArtwork = (work) => update({ work: work.slug });

  return (
    <>
      <Seo
        title="Shop"
        description="Collect original paintings and drawings by Mncedisi Simelane, or shop portrait T-shirts and canvas bags made from the work."
      />
      <PageHeader
        eyebrow="The shop"
        title="Collect the work. Wear the story."
        description="Original paintings and drawings, alongside small-batch T-shirts and bags carrying details from the work."
      />

      <section className={`container ${styles.shopBy}`} aria-label="Shop by department">
        {departments.map((dept) => (
          <button
            key={dept.key}
            type="button"
            className={styles.tile}
            aria-pressed={department === dept.key}
            onClick={() => update({ dept: department === dept.key ? 'all' : dept.key, cat: null, avail: null })}
          >
            <span className={styles.tileMedia}>{dept.image && <img src={dept.image} alt="" loading="lazy" />}</span>
            <span className={styles.tileText}>
              <span className={styles.tileTitle}>{dept.label}</span>
              <span className={styles.tileBlurb}>{dept.blurb}</span>
              <span className={styles.tileMeta}>
                {pluralize(dept.count, 'piece')}{dept.from !== null ? ` · from ${formatPrice(dept.from)}` : ''}
                <LuArrowRight className="icon icon--sm" aria-hidden="true" />
              </span>
            </span>
          </button>
        ))}
      </section>

      <Toolbar count={loading ? null : pluralize(visible.length, 'piece')}>
        <FilterChips
          label="Department"
          options={[{ value: 'all', label: 'Everything' }, ...departments.map((dept) => ({ value: dept.key, label: dept.label }))]}
          value={department}
          onChange={(value) => update({ dept: value, cat: null, avail: null })}
        />
        {department === 'originals' && (
          <>
            <FilterChips label="Medium" options={categories} value={category} onChange={(value) => update({ cat: value })} />
            <FilterChips label="Availability" options={AVAILABILITY} value={availability} onChange={(value) => update({ avail: value })} />
          </>
        )}
        <label className={styles.sort}>
          <span className="sr-only">Sort by</span>
          <select className="form-field" value={sort} onChange={(event) => update({ sort: event.target.value })}>
            {SORTS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </Toolbar>

      <div className="container section--tight">
        {loading && <LoadingState message="Opening the shop…" />}
        {!loading && visible.length === 0 && (
          <div className="empty-state">
            <p className="muted">Nothing matches these filters right now.</p>
            <button type="button" className="button button--outline button--sm" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
          </div>
        )}
        {!loading && visible.length > 0 && (
          <div className="card-grid">
            {visible.map((item) => <ShopCard key={item.key} item={item} onOpenArtwork={openArtwork} />)}
          </div>
        )}
      </div>

      <section className={styles.assurances} aria-label="Buying from the studio">
        <ul className={`container ${styles.assuranceList}`}>
          {assurances.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon className={styles.assuranceIcon} aria-hidden="true" />
              <strong>{title}</strong>
              <span className="meta">{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="section tone-deep">
        <div className="container">
          <SectionHeading eyebrow="How ordering works" title="Order now, pay once it’s confirmed." />
          <ol className={styles.steps}>
            {orderingSteps.map(([title, text], index) => (
              <li key={title} className={styles.step}>
                <span className={styles.stepIndex}>{padIndex(index + 1)}</span>
                <h3 className="h3">{title}</h3>
                <p className="muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <MediaArchive
        id="edition-archive"
        eyebrow="Merch archive"
        title="Product, campaign & process"
        description="Product views, campaign photography and production images from the T-shirts and bags."
        filters={archiveFilters}
        items={merchMedia.filter((item) => !data.products.some((product) => product.image === item.path))}
      />

      <ArtworkDialog
        artwork={activeWork}
        onClose={() => update({ work: null })}
        onViewFullScreen={(work) => {
          update({ work: null });
          setLightbox(work);
        }}
      />
      <ImageLightbox
        slides={lightbox ? [{ src: lightbox.image, alt: lightbox.title }] : []}
        index={lightbox ? 0 : null}
        onClose={() => setLightbox(null)}
      />
    </>
  );
}
