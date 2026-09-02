import { useEffect, useMemo, useState } from 'react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { ProductCard } from '../../components/home/product-card';
import { getProducts } from '../../api/services';
import { Send, CheckCircle, Truck } from 'lucide-react';
import styles from '../../styles/app/ShopPage.module.css';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { merchMedia } from '../../lib/media-library';

const merchArchiveFilters = [
  { value: 'all', label: 'All edition imagery' },
  { value: 'products', label: 'Product views' },
  { value: 'lifestyle', label: 'Campaign' },
  { value: 'process', label: 'Making' },
];

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [allTypes, setAllTypes] = useState(['All']);
  const [archiveFilter, setArchiveFilter] = useState('all');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
        const types = ['All', ...new Set(data.map((p) => p.type))];
        setAllTypes(types);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts =
    filter === 'All' ? products : products.filter((p) => p.type === filter);

  const archiveItems = useMemo(() => {
    const productImages = new Set(products.map((product) => product.image));
    const unusedMedia = merchMedia.filter((item) => !productImages.has(item.path));
    return archiveFilter === 'all'
      ? unusedMedia
      : unusedMedia.filter((item) => item.category === archiveFilter);
  }, [archiveFilter, products]);

  if (loading) {
    return (
      <div className={styles.shopPage__state}>
        <LoadingSpinner message="Preparing studio editions…" />
      </div>
    );
  }

  return (
    <>
      <SEO
        title="Studio editions"
        description="Small-batch apparel and accessories carrying prints pulled straight from original paintings. Limited-run merch from the studio."
        url="https://gallery-noir.art/shop"
      />
      <PageHeader
        eyebrow="Studio editions"
        title="Take the work with you"
        description="Small-batch apparel and objects carrying details from original paintings. The studio confirms colour, size and delivery after every inquiry."
      />

      <div className="container container--wide section">
        {/* Category filter */}
        <div className={styles.shopPage__filterBar}>
          {allTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              aria-pressed={filter === type}
              className={`${styles.shopPage__filterChip} ${
                filter === type ? styles.shopPage__filterChipActive : ''
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Product grid */}
        <div className={styles.shopPage__grid}>
          {filteredProducts.length === 0 ? (
            <p>No products found in this category.</p>
          ) : (
            filteredProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))
          )}
        </div>

        <section className={styles.shopPage__archive} aria-labelledby="edition-archive-title">
          <div className={styles.shopPage__archiveHeader}>
            <div>
              <p className="eyebrow">Edition archive</p>
              <h2 id="edition-archive-title" className="section-title">Product, campaign &amp; process</h2>
            </div>
            <p>
              The wearable archive is kept separate from the original artwork collection, with
              each product view, campaign image, and production photograph clearly catalogued.
            </p>
          </div>

          <div className={styles.shopPage__archiveFilters} aria-label="Filter edition archive">
            {merchArchiveFilters.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setArchiveFilter(option.value)}
                aria-pressed={archiveFilter === option.value}
                className={`${styles.shopPage__filterChip} ${
                  archiveFilter === option.value ? styles.shopPage__filterChipActive : ''
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className={styles.shopPage__archiveGrid}>
            {archiveItems.map((item) => (
              <figure key={item.path} className={styles.shopPage__archiveCard}>
                <div className={styles.shopPage__archiveMedia}>
                  <img src={item.path} alt={item.title} loading="lazy" />
                </div>
                <figcaption>
                  <span>{item.title}</span>
                  <span>{item.category}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <div className={styles.shopPage__panel}>
          <h2 className={`section-title ${styles.shopPage__panelTitle}`}>
            How ordering works
          </h2>
          <ol className={styles.shopPage__steps}>
            <li className={styles.shopPage__step}>
              <div className={styles.shopPage__stepIcon}>
                <Send size={24} />
              </div>
              <div className={styles.shopPage__stepContent}>
                <span className={styles.shopPage__stepNumber}>1. Inquire.</span>
                <p>Tell the studio the item, size and color you want.</p>
              </div>
            </li>
            <li className={styles.shopPage__step}>
              <div className={styles.shopPage__stepIcon}>
                <CheckCircle size={24} />
              </div>
              <div className={styles.shopPage__stepContent}>
                <span className={styles.shopPage__stepNumber}>2. Confirm.</span>
                <p>
                  You&apos;ll get a reply with availability, total and a secure
                  payment link.
                </p>
              </div>
            </li>
            <li className={styles.shopPage__step}>
              <div className={styles.shopPage__stepIcon}>
                <Truck size={24} />
              </div>
              <div className={styles.shopPage__stepContent}>
                <span className={styles.shopPage__stepNumber}>3. Ship.</span>
                <p>Pieces are printed in small batches and shipped worldwide.</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </>
  );
}
