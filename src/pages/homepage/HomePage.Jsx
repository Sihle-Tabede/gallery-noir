// src/app/home/HomePage.jsx
import { useState } from 'react';
import { Palette } from 'lucide-react'; // ✅ ADDED – proper icon
import { SEO } from '../../components/ui/seo';
import { Hero } from '../../components/home/hero';
import { FeaturedWork } from '../../components/home/featured-work';
import { VisionStrip } from '../../components/home/vision-strip';
import { MerchPreview } from '../../components/home/merch-preview';
import { VirtualGallery } from '../../components/ui/virtual-gallery';
import { artworks } from '../../lib/data';

export default function HomePage() {
  const [showVirtualGallery, setShowVirtualGallery] = useState(false);

  return (
    <>
      <SEO />
      <Hero />
      <FeaturedWork />
      <VisionStrip />
      <MerchPreview />

      {/* Virtual Gallery Button */}
      <div className="container container--wide section" style={{ paddingTop: '0' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '1rem',
          flexWrap: 'wrap',
        }}>
          <button
            onClick={() => setShowVirtualGallery(true)}
            className="button button--default button--lg"
          >
            <Palette className="icon icon--sm" />
            Explore Virtual Gallery
          </button>
        </div>
      </div>

      {/* Uses the existing utility classes – all defined in global.css */}
      <section className="bg-accent text-accent-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-20">
          <h2 className="text-balance font-heading text-3xl font-semibold leading-tight md:text-4xl">
            Looking for an original, or a commission?
          </h2>
          <a
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-accent-foreground px-6 py-3 text-sm font-medium text-accent transition-opacity hover:opacity-90"
          >
            Get in touch
          </a>
        </div>
      </section>

      {/* Virtual Gallery Modal */}
      {showVirtualGallery && (
        <VirtualGallery
          artworks={artworks}
          onClose={() => setShowVirtualGallery(false)}
        />
      )}
    </>
  );
}