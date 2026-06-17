import { InquiryDialog } from './inquiry-dialog';

export function ProductCard({ product }) {
  return (
    <article className="product-card">
      <div className="media-frame media-frame--square">
        <img
          src={product.image || '/placeholder.svg'}
          alt={`${product.name} — ${product.type}`}
          className="media-frame__image product-card__image"
        />
      </div>
      <div className="stack stack--xs" style={{ marginTop: '1rem' }}>
        <h2 className="product-card__title">{product.name}</h2>
        <span className="product-card__price">{product.price}</span>
      </div>
      <p className="product-card__description" style={{ marginTop: '0.35rem' }}>
        {product.description}
      </p>
      <dl className="product-card__details">
        <div className="product-card__row">
          <dt>Colors:</dt>
          <dd>{product.colors.join(', ')}</dd>
        </div>
        <div className="product-card__row">
          <dt>Sizes:</dt>
          <dd>{product.sizes.join(', ')}</dd>
        </div>
      </dl>
      <div style={{ marginTop: '1.25rem' }}>
        <InquiryDialog
          itemTitle={product.name}
          itemMeta={`${product.type} · ${product.price} · Sizes: ${product.sizes.join(', ')}`}
          triggerLabel="Inquire to order"
          triggerClassName="button--full"
        />
      </div>
    </article>
  );
}