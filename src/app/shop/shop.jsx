import { useState } from 'react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { ProductCard } from '../../components/home/product-card';
import { products } from '../../lib/data';
import { Send, CheckCircle, Truck } from 'lucide-react';
import styles from '../../styles/app/ShopPage.module.css';

// Get unique product types for filter
const allTypes = ['All', ...new Set(products.map((p) => p.type))];

export default function ShopPage() {
  const [filter, setFilter] = useState('All');

  const filteredProducts =
    filter === 'All' ? products : products.filter((p) => p.type === filter);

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
          {filteredProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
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