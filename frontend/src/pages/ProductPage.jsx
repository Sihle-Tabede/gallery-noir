import { Link, useParams } from 'react-router-dom';
import { LuArrowLeft } from 'react-icons/lu';
import { getProductById, getProducts } from '../api/services';
import { InquiryDialog } from '../components/artwork/InquiryDialog';
import { SectionHeading } from '../components/layout/SectionHeading';
import { PaymentDialog } from '../components/shop/PaymentDialog';
import { ProductCard } from '../components/shop/ProductCard';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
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
        action={{ to: '/shop', label: 'Back to editions' }}
      />
    );
  }

  const related = products.filter((item) => item.slug !== product.slug).slice(0, 4);
  const specs = [
    ['Colours', product.colors.join(', ')],
    ['Sizes', product.sizes.join(', ')],
    ['Availability', product.stock > 0 ? 'Made in limited batches' : 'Currently unavailable'],
    ['Fulfilment', 'Confirmed by the studio after inquiry'],
  ].filter(([, value]) => value);

  return (
    <>
      <Seo title={product.name} description={product.description} image={product.image} type="product" />

      <div className="container section--tight">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Editions', to: '/shop' }, { label: product.name }]} />

        <div className={styles.layout}>
          <div className="frame frame--portrait">
            <img src={product.image} alt={`${product.name}, ${product.type}`} />
          </div>

          <div className={styles.details}>
            <div className={styles.heading}>
              <p className="eyebrow">Studio edition · {product.type}</p>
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

            <div className={styles.actions}>
              <InquiryDialog
                itemTitle={product.name}
                itemMeta={[product.type, product.price, product.sizes.length && `Sizes ${product.sizes.join(', ')}`].filter(Boolean).join(' · ')}
                triggerLabel="Inquire to order"
                className="button--lg"
              />
              {product.stock > 0 && (
                <PaymentDialog
                  itemTitle={product.name}
                  itemMeta={[product.type, product.price].filter(Boolean).join(' · ')}
                  price={product.price}
                  className="button--lg"
                />
              )}
              <Link to="/shop" className="button button--ghost button--lg">
                <LuArrowLeft className="icon icon--sm" aria-hidden="true" /> All editions
              </Link>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--bordered">
          <div className="container">
            <SectionHeading eyebrow="Also from the studio" title="More editions" />
            <div className="card-grid">
              {related.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
