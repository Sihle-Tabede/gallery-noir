import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SEO } from "../../components/ui/seo";
import { PageHeader } from "../../components/home/page-header";
import styles from "../../styles/app/ProductDetail.module.css";
import { Breadcrumbs } from "../../components/ui/breadcrumbs";
import { getProductById } from "../../api/services"; // ✅ Added
import { LoadingSpinner } from "../../components/ui/loading-spinner"; // Optional

export default function ProductDetail() {
  const { slug } = useParams(); // slug is the product ID
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // ✅ Fetch product from API
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await getProductById(slug);
        setProduct(data);
      } catch (err) {
        console.error('Product fetch error:', err);
        setError('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="container section" style={{ paddingTop: "6rem", textAlign: 'center' }}>
        <LoadingSpinner message="Loading product..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container section" style={{ paddingTop: "6rem" }}>
        <h2>{error || 'Product not found'}</h2>
        <Link to="/shop" className="button button--default">
          ← Back to shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={product.name}
        description={product.description}
        image={product.image_url}
        url={`https://gallery-noir.art/shop/${product.id}`}
        type="product"
        article={{
          publishedTime: '2026-01-01',
          author: 'Mncedisi Simelane',
        }}
      />
      <div className={styles.pageWrapper}>
        <Breadcrumbs />
        <PageHeader
          eyebrow="Merch"
          title={product.name}
          description={`${product.category || 'Product'} · $${product.price}`}
        />
        <div className="container container--wide section">
          <div className={styles.productDetailLayout}>
            <div className={styles.productDetailMedia}>
              <div
                className="media-frame media-frame--square"
                style={{ width: "100%" }}
              >
                <img
                  src={product.image_url || "/placeholder.svg"}
                  alt={`${product.name} — ${product.category || 'Product'}. ${product.description}`}
                  className="media-frame__image"
                  onError={(e) => {
                    console.error("Image failed to load:", e.target.src);
                    e.target.src = "/placeholder.svg";
                  }}
                />
              </div>
            </div>
            <div className={styles.productDetailContent}>
              <p className={styles.productType}>{product.category || 'Product'}</p>
              <h2 className={styles.productName}>{product.name}</h2>
              <p className={styles.productPrice}>${product.price}</p>
              <p className={styles.productDescription}>{product.description}</p>
              <p className={styles.productStock}>
                Status: {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
              </p>
              <div className={styles.productActions}>
                <Link to="/shop" className="button button--outline">
                  <ArrowLeft className="icon icon--sm" /> Back to shop
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}