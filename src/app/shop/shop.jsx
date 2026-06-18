import { PageHeader } from '../../components/home/page-header';
import { ProductCard } from '../../components/home/product-card';
import { products } from '../../lib/data';
import styles from '../../styles/app/ShopPage.module.css';

export default function ShopPage() {
  return (
    <>
      <PageHeader
        eyebrow="Merch shop"
        title="Wear the work"
        description="Small-batch apparel and accessories carrying prints pulled straight from original paintings. To order, send an inquiry and the studio will confirm size, color and shipping."
      />
      <div className="container container--wide section">
        <div className={styles.shopPage__grid}>
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>

        <div className={styles.shopPage__panel}>
          <h2 className="section-title" style={{ fontSize: '1.65rem' }}>
            How ordering works
          </h2>
          <ol className={styles.shopPage__steps}>
            <li>
              <span className={styles.shopPage__stepNumber}>1. Inquire.</span>{' '}
              Tell the studio the item, size and color you want.
            </li>
            <li>
              <span className={styles.shopPage__stepNumber}>2. Confirm.</span>{' '}
              You&apos;ll get a reply with availability, total and a secure
              payment link.
            </li>
            <li>
              <span className={styles.shopPage__stepNumber}>3. Ship.</span>{' '}
              Pieces are printed in small batches and shipped worldwide.
            </li>
          </ol>
        </div>
      </div>
    </>
  );
}