import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { site } from '../../config/site';

const DEFAULT_TITLE = `${site.name} · Contemporary art by ${site.artist}`;

/**
 * Page metadata. The canonical URL is derived from the current route, so pages
 * only describe themselves. Private pages pass `noindex`.
 */
export function Seo({ title, description = site.description, image = site.shareImage, type = 'website', article, noindex = false }) {
  const { pathname } = useLocation();
  const url = `${site.url}${pathname === '/' ? '' : pathname}`;
  const fullTitle = title ? `${title} · ${site.name}` : DEFAULT_TITLE;
  const imageUrl = image ? (image.startsWith('http') ? image : `${site.url}${image}`) : null;

  const structuredData = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        image: imageUrl || undefined,
        datePublished: article.publishedTime,
        author: { '@type': 'Person', name: site.artist },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'ArtGallery',
        name: site.name,
        description,
        url,
        founder: { '@type': 'Person', name: site.artist },
      };

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={site.name} />
      {imageUrl && <meta property="og:image" content={imageUrl} />}

      <meta name="twitter:card" content={imageUrl ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}

      {article && <meta property="article:published_time" content={article.publishedTime} />}
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  );
}
