import { useState, useEffect } from 'react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { ProductCard } from '../../components/home/product-card';
import { getProducts } from '../../api/services'; // ✅ Added
import { Send, CheckCircle, Truck } from 'lucide-react';
import styles from '../../styles/app/ShopPage.module.css';
import { LoadingSpinner } from '../../components/ui/loading-spinner';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');
  const [allTypes, setAllTypes] = useState(['All']);

  // ✅ Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
        // Extract unique categories/types
        const types = ['All', ...new Set(data.map((p) => p.category || 'Product'))];
        setAllTypes(types);
      } catch (err) {
        console.error('Products fetch error:', err);
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts =
    filter === 'All' ? products : products.filter((p) => (p.category || 'Product') === filter);

  if (loading) {
    return (
      <div className="container section" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <LoadingSpinner message="Loading products..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container section" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
    <>
      <SEO
        title="Shop – Wearable Art & Merch"
        description="Small-batch apparel and accessories carrying prints pulled straight from original paintings. Limited-run merch from the studio."
        url="https://gallery-noir.art/shop"
      />
      <PageHeader
        eyebrow="Merch shop"
        title="Wear the work"
        description="Small-batch apparel and accessories carrying prints pulled straight from original paintings. To order, send an inquiry and the studio will confirm size, color and shipping."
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
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>

        {/* How ordering works panel */}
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