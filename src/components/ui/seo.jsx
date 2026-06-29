import { Helmet } from 'react-helmet-async';

const defaultMetadata = {
  title: 'Gallery Noir – Contemporary Art by Mncedisi Simelane',
  description: 'Original paintings, drawings and wearable art by South African artist Mncedisi Simelane.',
  image: '/og-image.jpg',
  url: 'https://gallery-noir.art',
  siteName: 'Gallery Noir',
  twitterHandle: '@gallerynoir',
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
  const metaImage = image || defaultMetadata.image;
  const metaUrl = url || defaultMetadata.url;

  return (
    <Helmet>
      <title>{metaTitle}</title>
      <meta name="description" content={metaDescription} />
      <link rel="canonical" href={metaUrl} />

      <meta property="og:title" content={metaTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={metaImage} />
      <meta property="og:url" content={metaUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={defaultMetadata.siteName} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={metaTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={metaImage} />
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
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ArtGallery',
          name: defaultMetadata.siteName,
          description: metaDescription,
          url: metaUrl,
          image: metaImage,
          artist: {
            '@type': 'Person',
            name: 'Mncedisi Simelane',
          },
          ...(article && {
            '@type': 'Article',
            headline: title,
            datePublished: article.publishedTime,
            author: {
              '@type': 'Person',
              name: article.author || 'Mncedisi Simelane',
            },
          }),
        })}
      </script>

      {children}
    </Helmet>
  );
}