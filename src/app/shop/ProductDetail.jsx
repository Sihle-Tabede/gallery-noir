import { useParams, Link } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { SEO } from "../../components/ui/seo";
import { products } from "../../lib/data";
import { PageHeader } from "../../components/home/page-header";
import styles from "../../styles/app/ProductDetail.module.css";
import { Breadcrumbs } from "../../components/ui/breadcrumbs";

export default function ProductDetail() {
  const { slug } = useParams();
  const product = products.find((p) => p.slug === slug);

  // Reset body overflow on mount
  useEffect(() => {
    document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  if (!product) {
    return (
      <div className="container section" style={{ paddingTop: "6rem" }}>
        <h2>Product not found</h2>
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
        image={product.image}
        url={`https://gallery-noir.art/shop/${product.slug}`}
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
          description={`${product.type} · ${product.price}`}
        />
        <div className="container container--wide section">
          <div className={styles.productDetailLayout}>
            <div className={styles.productDetailMedia}>
              <div
                className="media-frame media-frame--square"
                style={{ width: "100%" }}
              >
                <img
                  src={product.image || "/placeholder.svg"}
                  alt={`${product.name} — ${product.type}. ${product.description}`}
                  className="media-frame__image"
                  onError={(e) => {
                    console.error("Image failed to load:", e.target.src);
                    e.target.src = "/placeholder.svg";
                  }}
                />
              </div>
            </div>
            <div className={styles.productDetailContent}>
              <p className={styles.productType}>{product.type}</p>
              <h2 className={styles.productName}>{product.name}</h2>
              <p className={styles.productPrice}>{product.price}</p>
              <p className={styles.productDescription}>{product.description}</p>
              {product.colors && (
                <div className={styles.productColors}>
                  <strong>Colors:</strong> {product.colors.join(", ")}
                </div>
              )}
              {product.sizes && (
                <div className={styles.productSizes}>
                  <strong>Sizes:</strong> {product.sizes.join(", ")}
                </div>
              )}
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