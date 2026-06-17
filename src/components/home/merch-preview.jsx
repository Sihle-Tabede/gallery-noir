import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { products } from '../../lib/data';

export function MerchPreview() {
  return (
    <section className="section section--divider merch-preview">
      <div className="container container--wide section--lg">
        <div className="merch-preview__header">
          <div>
            <p className="eyebrow">
              Wear the work
            </p>
            <h2 className="feature-section__title">
              Limited-run merch
            </h2>
          </div>
          <Link
            to="/shop"
            className="merch-preview__link"
          >
            Shop all
            <ArrowUpRight className="icon icon--sm" />
          </Link>
        </div>

        <div className="product-grid" style={{ marginTop: '2.5rem' }}>
          {products.map((product) => (
            <Link key={product.slug} to={`/shop/${product.slug}`} className="product-card">
              <div className="media-frame media-frame--square">
                <img
                  src={product.image || '/placeholder.svg'}
                  alt={`${product.name} — ${product.type}`}
                  className="media-frame__image product-card__image"
                />
              </div>
              <div className="stack stack--xs" style={{ marginTop: '0.85rem' }}>
                <p className="product-card__title">
                  {product.name}
                </p>
                <p className="product-card__price">{product.price}</p>
              </div>
              <p className="product-card__description">{product.type}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}