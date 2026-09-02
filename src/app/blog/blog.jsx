import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowUpRight } from 'lucide-react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { LoadingSpinner } from '../../components/ui/loading-spinner';
import { getBlogPosts } from '../../api/services';
import styles from '../../styles/app/BlogPage.module.css';

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getBlogPosts()
      .then((items) => active && setPosts(items))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner message="Opening the studio journal…" fullPage />;
  }

  return (
    <>
      <SEO
        title="Studio journal"
        description="Behind-the-scenes studio updates, process notes, and new works from the Gallery Noir studio."
        url="https://gallery-noir.art/blog"
      />
      <PageHeader
        eyebrow="Studio journal"
        title="Notes from the studio"
        description="Behind-the-scenes updates, process notes, and new works — straight from the easel."
      />

      <div className="container container--wide section">
        <div className={styles.blogPage__grid}>
          {posts.map((post) => (
            <article key={post.slug} className={styles.blogPage__card}>
              <Link to={`/blog/${post.slug}`} className={styles.blogPage__link}>
                <div className={styles.blogPage__image}>
                  <img
                    src={post.image || '/media/artworks/portraits/fragmented-gaze.webp'}
                    alt={post.title}
                    loading="lazy"
                  />
                  <span className={styles.blogPage__category}>{post.category}</span>
                </div>
                <div className={styles.blogPage__content}>
                  <h2 className={styles.blogPage__title}>{post.title}</h2>
                  <p className={styles.blogPage__excerpt}>{post.excerpt}</p>
                  <div className={styles.blogPage__meta}>
                    <span className={styles.blogPage__date}>
                      <Calendar size={14} />
                      {new Date(post.date).toLocaleDateString('en-ZA', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className={styles.blogPage__readTime}>
                      <Clock size={14} />
                      {post.readTime}
                    </span>
                  </div>
                  <span className={styles.blogPage__readMore}>
                    Read more <ArrowUpRight size={16} />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
