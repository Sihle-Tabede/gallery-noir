import { Link } from 'react-router-dom';

export function ProductCard({ product }) {
  const options = [
    product.colors.length > 1 ? `${product.colors.length} colours` : product.colors[0],
    product.sizes.length > 1 ? `${product.sizes[0]}–${product.sizes.at(-1)}` : product.sizes[0],
  ].filter(Boolean);

  return (
    <article className="card zoom-on-hover">
      <div className="frame frame--portrait">
        <img src={product.image} alt={`${product.name}, ${product.type}`} loading="lazy" decoding="async" />
      </div>
      <div className="card__caption">
        <div className="card__text">
          <p className="label">{product.type}</p>
          <h3 className="card__title">
            <Link to={`/shop/${product.slug}`} className="card__link">{product.name}</Link>
          </h3>
          {options.length > 0 && <p className="card__meta">{options.join(' · ')}</p>}
        </div>
        <p className="card__price">{product.price}</p>
      </div>
    </article>
  );
}
