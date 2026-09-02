import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../../api/services';
import { InquiryDialog } from '../../components/home/inquiry-dialog';
import { Breadcrumbs } from '../../components/ui/breadcrumbs';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { SEO } from '../../components/ui/seo';
import styles from '../../styles/app/ProductDetail.module.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getProductById(slug)
      .then((item) => active && setProduct(item))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className={styles.stateWrapper}>
        <LoadingSpinner message="Loading product…" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className={`container container--narrow ${styles.stateWrapper}`}>
        <p className="eyebrow">Edition not found</p>
        <h1 className="section-title">This piece is no longer listed.</h1>
        <Link to="/shop" className="button button--outline">
          <ArrowLeft className="icon icon--sm" /> Back to editions
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={product.name}
        description={product.description}
        image={product.image}
        url={`https://gallery-noir.art/shop/${product.slug}`}
        type="product"
      />
      <div className={styles.pageWrapper}>
        <div className="container container--wide">
          <Breadcrumbs />
        </div>
        <div className={`container container--wide ${styles.productSection}`}>
          <div className={styles.productDetailLayout}>
            <div className={styles.productDetailMedia}>
              <div className="media-frame media-frame--square">
                <img
                  src={product.image}
                  alt={`${product.name} — ${product.type}. ${product.description}`}
                  className="media-frame__image"
                />
              </div>
            </div>

            <div className={styles.productDetailContent}>
              <p className="eyebrow">Studio edition · {product.type}</p>
              <h1 className={styles.productName}>{product.name}</h1>
              <p className={styles.productPrice}>{product.price}</p>
              <p className={styles.productDescription}>{product.description}</p>

              <dl className={styles.productSpecs}>
                {product.colors.length > 0 && (
                  <div><dt>Colours</dt><dd>{product.colors.join(', ')}</dd></div>
                )}
                {product.sizes.length > 0 && (
                  <div><dt>Sizes</dt><dd>{product.sizes.join(', ')}</dd></div>
                )}
                <div>
                  <dt>Availability</dt>
                  <dd>{product.stock > 0 ? 'Made in limited batches' : 'Currently unavailable'}</dd>
                </div>
                <div><dt>Fulfilment</dt><dd>Confirmed by the studio after inquiry</dd></div>
              </dl>

              <div className={styles.productActions}>
                <InquiryDialog
                  itemTitle={product.name}
                  itemMeta={`${product.type} · ${product.price}`}
                  triggerLabel="Inquire to order"
                />
                <Link to="/shop" className="button button--outline">
                  <ArrowLeft className="icon icon--sm" /> Back to editions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
