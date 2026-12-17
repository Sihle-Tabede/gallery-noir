import { useMemo, useState } from 'react';
import { getProducts } from '../api/services';
import { PageHeader } from '../components/layout/PageHeader';
import { SectionHeading } from '../components/layout/SectionHeading';
import { ProductCard } from '../components/shop/ProductCard';
import { FilterChips } from '../components/ui/FilterChips';
import { LoadingState } from '../components/ui/LoadingState';
import { MediaArchive } from '../components/ui/MediaArchive';
import { Seo } from '../components/ui/Seo';
import { Toolbar } from '../components/ui/Toolbar';
import { merchMedia } from '../data/media-library';
import { useAsync } from '../hooks/useAsync';
import { padIndex, pluralize } from '../lib/format';
import styles from './ShopPage.module.css';

const archiveFilters = [
  { value: 'all', label: 'All' },
  { value: 'products', label: 'Product views' },
  { value: 'lifestyle', label: 'Campaign' },
  { value: 'process', label: 'Making' },
];

const orderingSteps = [
  ['Inquire', 'Tell the studio which piece, size and colour you would like.'],
  ['Confirm', 'You receive availability, the total and a secure payment link.'],
  ['Receive', 'Pieces are printed in small batches and shipped worldwide.'],
];

export default function ShopPage() {
  const { data: products, loading } = useAsync(getProducts, [], []);
  const [type, setType] = useState('All');

  const types = useMemo(() => ['All', ...new Set(products.map((product) => product.type))], [products]);
  const visible = type === 'All' ? products : products.filter((product) => product.type === type);

  // The edition archive shows only photographs not already used as a product image.
  const archiveItems = useMemo(() => {
    const productImages = new Set(products.map((product) => product.image));
    return merchMedia.filter((item) => !productImages.has(item.path));
  }, [products]);

  return (
    <>
      <Seo
        title="Studio editions"
        description="Small-batch apparel and accessories carrying prints pulled straight from original works by Mncedisi Simelane."
      />
      <PageHeader
        eyebrow="Studio editions"
        title="Take the work with you"
        description="Small-batch apparel and objects carrying details from original paintings. The studio confirms colour, size and delivery with every order."
      />

      <Toolbar count={loading ? null : pluralize(visible.length, 'edition')}>
        <FilterChips label="Filter by type" options={types} value={type} onChange={setType} />
      </Toolbar>

      <div className="container section--tight">
        {loading ? (
          <LoadingState message="Preparing studio editions…" />
        ) : (
          <div className="card-grid">
            {visible.map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        )}
      </div>

      <section className="section tone-deep">
        <div className="container">
          <SectionHeading eyebrow="How ordering works" title="Made to order, confirmed personally." />
          <ol className={styles.steps}>
            {orderingSteps.map(([title, text], index) => (
              <li key={title} className={styles.step}>
                <span className={styles.stepIndex}>{padIndex(index + 1)}</span>
                <h3 className="h3">{title}</h3>
                <p className="muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <MediaArchive
        id="edition-archive"
        eyebrow="Edition archive"
        title="Product, campaign & process"
        description="Product views, campaign photography and production images from the wearable editions, catalogued separately from the original works."
        filters={archiveFilters}
        items={archiveItems}
      />
    </>
  );
}
