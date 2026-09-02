import { Helmet } from 'react-helmet-async';

const defaultMetadata = {
  title: 'Gallery Noir – Contemporary Art by Mncedisi Simelane',
  description: 'Original paintings, drawings and wearable art by South African artist Mncedisi Simelane.',
  url: 'https://gallery-noir.art',
  siteName: 'Gallery Noir',
  twitterHandle: '@mncaerh_simelane',
};

export function SEO({ 
  title, 
  description, 
  image, 
  url, 
  type = 'website',
  article,
  children,
}) {
  const metaTitle = title ? `${title} – Gallery Noir` : defaultMetadata.title;
  const metaDescription = description || defaultMetadata.description;
  const metaUrl = url || defaultMetadata.url;
  const metaImage = image
    ? image.startsWith('http') ? image : `${defaultMetadata.url}${image}`
    : null;

  const structuredData = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description: metaDescription,
        datePublished: article.publishedTime,
        author: { '@type': 'Person', name: article.author || 'Mncedisi Simelane' },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'ArtGallery',
        name: defaultMetadata.siteName,
        description: metaDescription,
        url: metaUrl,
        artist: { '@type': 'Person', name: 'Mncedisi Simelane' },
      };

  return (
    <Helmet>
      <title>{metaTitle}</title>
      <meta name="description" content={metaDescription} />
      <link rel="canonical" href={metaUrl} />

      <meta property="og:title" content={metaTitle} />
      <meta property="og:description" content={metaDescription} />
      {metaImage && <meta property="og:image" content={metaImage} />}
      <meta property="og:url" content={metaUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={defaultMetadata.siteName} />

      <meta name="twitter:card" content={metaImage ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={metaTitle} />
      <meta name="twitter:description" content={metaDescription} />
      {metaImage && <meta name="twitter:image" content={metaImage} />}
      {defaultMetadata.twitterHandle && (
        <meta name="twitter:site" content={defaultMetadata.twitterHandle} />
      )}

      {article && (
        <>
          <meta property="article:published_time" content={article.publishedTime} />
          <meta property="article:author" content={article.author || 'Mncedisi Simelane'} />
        </>
      )}

      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>

      {children}
    </Helmet>
  );
}
