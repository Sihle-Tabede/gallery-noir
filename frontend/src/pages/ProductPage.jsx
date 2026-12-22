import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LuArrowLeft, LuMinus, LuPlus, LuRuler, LuShoppingBag } from 'react-icons/lu';
import clsx from 'clsx';
import { getProductById, getProducts } from '../api/services';
import { InquiryDialog } from '../components/artwork/InquiryDialog';
import { SectionHeading } from '../components/layout/SectionHeading';
import { ProductCard } from '../components/shop/ProductCard';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Dialog, DialogContent, DialogTitle } from '../components/ui/Dialog';
import { productLine, useCart } from '../context/CartContext';
import { swatchColour } from '../lib/swatches';
import { LoadingState } from '../components/ui/LoadingState';
import { Seo } from '../components/ui/Seo';
import { useAsync } from '../hooks/useAsync';
import NotFoundPage from './NotFoundPage';
import styles from './ProductPage.module.css';

export default function ProductPage() {
  const { slug } = useParams();
  const { data: product, loading } = useAsync(() => getProductById(slug), [slug]);
  const { data: products } = useAsync(getProducts, [], []);

  if (loading) return <LoadingState message="Loading edition…" fullPage />;
  if (!product) {
    return (
      <NotFoundPage
        eyebrow="Edition not found"
        title="This piece is no longer listed."
        action={{ to: '/shop', label: 'Back to the shop' }}
      />
    );
  }

  const related = products.filter((item) => item.slug !== product.slug).slice(0, 4);
  const specs = [
    ['Availability', product.stock > 0 ? 'Made in limited batches' : 'Currently unavailable'],
    ['Delivery', 'Quoted by the studio when it confirms your order'],
    ['Payment', 'No payment online yet: you pay once the studio confirms'],
  ];

  return (
    <>
      <Seo title={product.name} description={product.description} image={product.image} type="product" />

      <div className="container section--tight">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: product.name }]} />

        <div className={styles.layout}>
          <div className="frame frame--portrait">
            <img src={product.image} alt={`${product.name}, ${product.type}`} />
          </div>

          <div className={styles.details}>
            <div className={styles.heading}>
              <p className="eyebrow">Merch · {product.type === 'Accessories' ? 'Bags' : product.type === 'Apparel' ? 'T-shirts' : product.type}</p>
              <h1 className="h1">{product.name}</h1>
              <p className={styles.price}>{product.price}</p>
            </div>
            {product.description && <p className="lead">{product.description}</p>}

            <dl className={styles.specs}>
              {specs.map(([term, value]) => (
                <div key={term}>
                  <dt className="label">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            {product.stock > 0 && product.amount !== null ? (
              <PurchaseOptions key={product.slug} product={product} />
            ) : (
              <p className="muted">This piece is between batches. Ask the studio when it will be back.</p>
            )}

            <div className={styles.actions}>
              <InquiryDialog
                itemTitle={product.name}
                itemMeta={[product.type, product.price, product.sizes.length && `Sizes ${product.sizes.join(', ')}`].filter(Boolean).join(' · ')}
                triggerLabel="Ask a question"
                variant="outline"
              />
              <Link to={`/shop?dept=${product.type === 'Accessories' ? 'bags' : 'tshirts'}`} className="button button--ghost">
                <LuArrowLeft className="icon icon--sm" aria-hidden="true" /> Back to the shop
              </Link>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--bordered">
          <div className="container">
            <SectionHeading eyebrow="Also from the studio" title="More merch" />
            <div className="card-grid">
              {related.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

// PLACEHOLDER measurements: replace with the T-shirt supplier's own size chart before launch.
const SIZE_GUIDE = [
  ['S', '92–97', '69'],
  ['M', '98–103', '71'],
  ['L', '104–109', '73'],
  ['XL', '110–117', '75'],
  ['XXL', '118–125', '77'],
];

/** Colour swatches, size buttons and quantity, then "Add to cart". */
function PurchaseOptions({ product }) {
  const cart = useCart();
  // A lone option is chosen for the customer; with several, they pick (nothing is guessed).
  const [color, setColor] = useState(product.colors.length === 1 ? product.colors[0] : null);
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : null);
  const [quantity, setQuantity] = useState(1);
  const [missing, setMissing] = useState(false);
  const isApparel = product.type === 'Apparel';

  const add = () => {
    const needsColor = product.colors.length > 1 && !color;
    const needsSize = product.sizes.length > 1 && !size;
    if (needsColor || needsSize) {
      setMissing(true);
      return;
    }
    cart.add(productLine(product, { size, color }), { quantity });
  };

  return (
    <div className={styles.purchase}>
      {product.colors.length > 0 && (
        <fieldset className={styles.option}>
          <legend className={styles.optionLabel}>
            Colour <span>{color || 'Choose a colour'}</span>
          </legend>
          <div className={styles.swatches}>
            {product.colors.map((option) => (
              <button
                key={option}
                type="button"
                className={styles.swatch}
                style={{ '--swatch': swatchColour(option) }}
                aria-pressed={color === option}
                aria-label={option}
                title={option}
                onClick={() => { setColor(option); setMissing(false); }}
              />
            ))}
          </div>
          {missing && product.colors.length > 1 && !color && <p className="form-error">Please choose a colour.</p>}
        </fieldset>
      )}

      {product.sizes.length > 0 && (
        <fieldset className={styles.option}>
          <legend className={styles.optionLabel}>
            Size <span>{size || 'Choose a size'}</span>
            {isApparel && <SizeGuide />}
          </legend>
          <div className={styles.sizes}>
            {product.sizes.map((option) => (
              <button
                key={option}
                type="button"
                className={styles.size}
                aria-pressed={size === option}
                onClick={() => { setSize(option); setMissing(false); }}
              >
                {option}
              </button>
            ))}
          </div>
          {missing && product.sizes.length > 1 && !size && <p className="form-error">Please choose a size.</p>}
        </fieldset>
      )}

      <div className={styles.buyRow}>
        <div className={styles.stepper} role="group" aria-label="Quantity">
          <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} aria-label="Decrease quantity">
            <LuMinus aria-hidden="true" />
          </button>
          <span aria-live="polite">{quantity}</span>
          <button type="button" onClick={() => setQuantity((value) => Math.min(cart.maxQuantity, value + 1))} disabled={quantity >= cart.maxQuantity} aria-label="Increase quantity">
            <LuPlus aria-hidden="true" />
          </button>
        </div>
        <button type="button" className={clsx('button button--primary button--lg', styles.addButton)} onClick={add}>
          <LuShoppingBag className="icon icon--sm" aria-hidden="true" /> Add to cart
        </button>
      </div>
    </div>
  );
}

function SizeGuide() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button type="button" className={styles.guideLink} onClick={() => setOpen(true)}>
        <LuRuler className="icon icon--sm" aria-hidden="true" /> Size guide
      </button>
      <DialogContent>
        <div className="dialog__header">
          <DialogTitle>Size guide</DialogTitle>
          <p className="meta">Relaxed unisex fit. Measure around the fullest part of your chest; between sizes, choose the larger.</p>
        </div>
        <table className={styles.guide}>
          <thead>
            <tr><th scope="col">Size</th><th scope="col">Chest (cm)</th><th scope="col">Length (cm)</th></tr>
          </thead>
          <tbody>
            {SIZE_GUIDE.map(([label, chest, length]) => (
              <tr key={label}><th scope="row">{label}</th><td>{chest}</td><td>{length}</td></tr>
            ))}
          </tbody>
        </table>
      </DialogContent>
    </Dialog>
  );
}
