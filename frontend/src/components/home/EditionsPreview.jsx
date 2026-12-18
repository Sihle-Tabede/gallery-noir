import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { getProducts } from '../../api/services';
import { useAsync } from '../../hooks/useAsync';
import { SectionHeading } from '../layout/SectionHeading';
import { ProductCard } from '../shop/ProductCard';
import { LoadingState } from '../ui/LoadingState';

export function EditionsPreview() {
  const { data: products, loading } = useAsync(getProducts, [], []);

  return (
    <section className="section section--bordered">
      <div className="container">
        <SectionHeading eyebrow="Studio editions" title="The work, beyond the wall.">
          <Link to="/shop" className="link-arrow">
            Explore all editions <LuArrowRight className="icon icon--sm" aria-hidden="true" />
          </Link>
        </SectionHeading>
        {loading ? (
          <LoadingState message="Preparing studio editions…" />
        ) : (
          <div className="card-grid">
            {products.slice(0, 4).map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        )}
      </div>
    </section>
  );
}
