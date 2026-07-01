import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import { SEO } from '../../components/ui/seo';
import { blogPosts } from '../../lib/blog-data';
import styles from '../../styles/app/BlogPost.module.css';

export default function BlogPost() {
  const { slug } = useParams();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="container section" style={{ paddingTop: '6rem' }}>
        <h2>Post not found</h2>
        <Link to="/blog" className="button button--default">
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
                  {new Date(post.date).toLocaleDateString('en-US', {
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
              <img src={post.image || '/placeholder.svg'} alt={post.title} />
            </div>

            <div
              className={styles.blogPost__content}
              dangerouslySetInnerHTML={{ __html: post.content }}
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
                  Twitter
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