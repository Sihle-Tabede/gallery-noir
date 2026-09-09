import DOMPurify from 'dompurify';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import { SEO } from '../../components/ui/seo';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { getBlogPostById } from '../../api/services';
import styles from '../../styles/app/BlogPost.module.css';

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getBlogPostById(slug)
      .then((item) => active && setPost(item))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return <LoadingSpinner message="Opening journal entry…" fullPage />;
  }

  if (!post) {
    return (
      <div className={`container container--narrow ${styles.blogPost__state}`}>
        <p className="eyebrow">Journal entry not found</p>
        <h1 className="section-title">This note is no longer in the archive.</h1>
        <Link to="/blog" className="button button--outline">
          ← Back to blog
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={post.title}
        description={post.excerpt}
        image={post.image}
        url={`https://gallery-noir.art/blog/${post.slug}`}
        type="article"
        article={{
          publishedTime: post.date,
          author: 'Mncedisi Simelane',
        }}
      />
      <div className={styles.blogPost__wrapper}>
        <div className="container container--narrow section">
          <Link to="/blog" className={styles.blogPost__back}>
            <ArrowLeft size={16} /> Back to journal
          </Link>

          <article className={styles.blogPost__article}>
            <div className={styles.blogPost__header}>
              <span className={styles.blogPost__category}>{post.category}</span>
              <h1 className={styles.blogPost__title}>{post.title}</h1>
              <div className={styles.blogPost__meta}>
                <span className={styles.blogPost__date}>
                  <Calendar size={16} />
                  {new Date(post.date).toLocaleDateString('en-ZA', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span className={styles.blogPost__readTime}>
                  <Clock size={16} />
                  {post.readTime}
                </span>
              </div>
            </div>

            <div className={styles.blogPost__image}>
              <img src={post.image || '/media/artworks/portraits/fragmented-gaze.webp'} alt={post.title} />
            </div>

            <div
              className={styles.blogPost__content}
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content, { USE_PROFILES: { html: true } }) }}
            />

            <div className={styles.blogPost__footer}>
              <div className={styles.blogPost__share}>
                <span>Share this post:</span>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`https://gallery-noir.art/blog/${post.slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.blogPost__shareLink}
                >
                  X
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://gallery-noir.art/blog/${post.slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.blogPost__shareLink}
                >
                  Facebook
                </a>
              </div>
              <Link to="/blog" className="button button--outline">
                ← All posts
              </Link>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
