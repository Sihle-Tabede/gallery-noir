import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { artworks } from '../../lib/data';

export function FeaturedWork() {
  const featured = artworks.slice(0, 4);

  return (
    <section className="section section--divider feature-section">
      <div className="container container--wide section--lg">
        <div className="feature-section__header">
          <div>
            <p className="eyebrow">
              Selected work
            </p>
            <h2 className="feature-section__title">
              Recent paintings &amp; drawings
            </h2>
          </div>
          <Link
            to="/gallery"
            className="feature-section__link"
          >
            See all work
            <ArrowUpRight className="icon icon--sm" />
          </Link>
        </div>

        <div className="feature-grid" style={{ marginTop: '2.5rem' }}>
          {featured.map((art) => (
            <Link key={art.slug} to={`/gallery/${art.slug}`} className="feature-card">
              <div className="media-frame media-frame--portrait">
                <img
                  src={art.image || '/placeholder.svg'}
                  alt={`${art.title}, ${art.medium}`}
                  className="media-frame__image feature-card__image"
                />
              </div>
              <div className="stack stack--xs" style={{ marginTop: '0.85rem' }}>
                <p className="feature-card__title">
                  {art.title}
                </p>
                <p className="feature-card__meta">{art.medium} · {art.year}</p>
              </div>
              <p className="feature-card__meta" style={{ textTransform: 'capitalize', marginTop: '0.35rem' }}>
                {art.category}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}