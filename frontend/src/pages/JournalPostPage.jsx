import DOMPurify from 'dompurify';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getJournalPost } from '../api/services';
import { site } from '../config/site';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { LoadingState } from '../components/ui/LoadingState';
import { Seo } from '../components/ui/Seo';
import { useAsync } from '../hooks/useAsync';
import { formatDate } from '../lib/format';
import NotFoundPage from './NotFoundPage';
import styles from './JournalPostPage.module.css';

export default function JournalPostPage() {
  const { slug } = useParams();
  const { data: post, loading } = useAsync(() => getJournalPost(slug), [slug]);

  if (loading) return <LoadingState message="Opening journal entry…" fullPage />;
  if (!post) {
    return (
      <NotFoundPage
        eyebrow="Journal entry not found"
        title="This note is no longer in the archive."
        action={{ to: '/blog', label: 'Back to the journal' }}
      />
    );
  }

  const shareUrl = encodeURIComponent(`${site.url}/blog/${post.slug}`);

  return (
    <>
      <Seo
        title={post.title}
        description={post.excerpt}
        image={post.image}
        type="article"
        article={{ publishedTime: post.date }}
      />

      <article>
        <header className={`container container--narrow ${styles.header}`}>
          <Breadcrumbs items={[{ label: 'Journal', to: '/blog' }, { label: post.category }]} />
          <h1 className="h1">{post.title}</h1>
          {post.excerpt && <p className="lead">{post.excerpt}</p>}
          <p className={styles.meta}>
            <span>{site.artist}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.readTime}</span>
          </p>
        </header>

        <div className={`container container--medium ${styles.cover}`}>
          <div className="frame frame--landscape">
            <img src={post.image} alt="" />
          </div>
        </div>

        <div
          className={`container container--narrow prose ${styles.body}`}
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content, { USE_PROFILES: { html: true } }) }}
        />

        <footer className={`container container--narrow ${styles.footer}`}>
          <div className={styles.share}>
            <span className="label">Share</span>
            <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${shareUrl}`} target="_blank" rel="noopener noreferrer">X</a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer">Facebook</a>
          </div>
          <Link to="/blog" className="button button--outline">
            <ArrowLeft className="icon icon--sm" aria-hidden="true" /> All entries
          </Link>
        </footer>
      </article>
    </>
  );
}
