import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function Hero() {
  return (
    <section className="hero section--divider">
      <div className="container container--wide hero__inner">
        <div className="hero__copy">
          <p className="hero__badge">
            Contemporary artist · Pongola, South Africa
          </p>
          <h1 className="hero__title">
            Paint loud.
            <br />
            Draw <span className="text-accent">honest.</span>
          </h1>
          <p className="hero__lead">
            I&apos;m Mncedisi Simelane. I make bold, gestural paintings and drawings —
            and turn them into wearable, limited-run pieces. Originals and merch,
            straight from the studio.
          </p>
          <div className="hero__actions">
            <Link
              to="/gallery"
              className="button button--default button--lg"
            >
              View the gallery
              <ArrowUpRight className="icon icon--sm" />
            </Link>
            <Link
              to="/shop"
              className="button button--outline button--lg"
            >
              Shop merch
            </Link>
          </div>
        </div>

        <div className="hero__media">
          <div className="media-frame media-frame--portrait hero__frame">
            <img
              src="/the_artist/Artist_1.jpeg"
              alt="Portrait of the artist in the studio"
              className="media-frame__image"
            />
          </div>
          <div className="hero__caption">
            <p className="section-title" style={{ fontSize: '1.2rem' }}>Gallery Noir</p>
            <p className="section-lead" style={{ fontSize: '0.8rem' }}>
              Studio portrait · 2026
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}