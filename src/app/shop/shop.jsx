import { PageHeader } from '../../components/home/page-header';
import { ProductCard } from '../../components/home/product-card';
import { products } from '../../lib/data';
export default function ShopPage() {
  return (
    <>
      <PageHeader
        eyebrow="Merch shop"
        title="Wear the work"
        description="Small-batch apparel and accessories carrying prints pulled straight from original paintings. To order, send an inquiry and the studio will confirm size, color and shipping."
      />
      <div className="container container--wide section">
        <div className="shop-page__grid">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>

        <div className="shop-page__panel" style={{ marginTop: '2rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.65rem' }}>
            How ordering works
          </h2>
          <ol className="shop-page__steps" style={{ marginTop: '1rem' }}>
            <li>
              <span className="shop-page__step-number">1. Inquire.</span>{' '}
              Tell the studio the item, size and color you want.
            </li>
            <li>
              <span className="shop-page__step-number">2. Confirm.</span>{' '}
              You&apos;ll get a reply with availability, total and a secure
              payment link.
            </li>
            <li>
              <span className="shop-page__step-number">3. Ship.</span>{' '}
              Pieces are printed in small batches and shipped worldwide.
            </li>
          </ol>
        </div>
      </div>
    </>
  )
}