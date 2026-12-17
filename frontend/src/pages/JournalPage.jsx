import { Link } from 'react-router-dom';
import { getJournalPosts } from '../api/services';
import { PageHeader } from '../components/layout/PageHeader';
import { LoadingState } from '../components/ui/LoadingState';
import { Seo } from '../components/ui/Seo';
import { useAsync } from '../hooks/useAsync';
import { formatDate } from '../lib/format';
import styles from './JournalPage.module.css';

function PostMeta({ post }) {
  return (
    <p className={styles.meta}>
      <span>{post.category}</span>
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <span>{post.readTime}</span>
    </p>
  );
}

export default function JournalPage() {
  const { data: posts, loading } = useAsync(getJournalPosts, [], []);
  const [featured, ...rest] = posts;

  return (
    <>
      <Seo
        title="Studio journal"
        description="Studio updates, process notes and new works from the Gallery Noir studio."
      />
      <PageHeader
        eyebrow="Studio journal"
        title="Notes from the studio"
        description="Process notes, exhibition diaries and new work, straight from the easel."
      />

      <div className="container section--tight">
        {loading && <LoadingState message="Opening the journal…" />}
        {!loading && !featured && <p className="muted">New entries are on their way.</p>}

        {featured && (
          <article className={`${styles.featured} zoom-on-hover`}>
            <div className="frame frame--landscape">
              <img src={featured.image} alt="" />
            </div>
            <div className={styles.featuredBody}>
              <PostMeta post={featured} />
              <h2 className="h2">
                <Link to={`/blog/${featured.slug}`} className="card__link">{featured.title}</Link>
              </h2>
              <p className="lead">{featured.excerpt}</p>
              <span className="link-arrow">Read the entry</span>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <div className={`card-grid ${styles.grid}`}>
            {rest.map((post) => (
              <article key={post.slug} className="card zoom-on-hover">
                <div className="frame frame--landscape">
                  <img src={post.image} alt="" loading="lazy" decoding="async" />
                </div>
                <PostMeta post={post} />
                <h2 className="card__title">
                  <Link to={`/blog/${post.slug}`} className="card__link">{post.title}</Link>
                </h2>
                <p className="muted">{post.excerpt}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
