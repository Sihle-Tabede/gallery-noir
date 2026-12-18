import DOMPurify from 'dompurify';
import { Link, useParams } from 'react-router-dom';
import { FaFacebookF, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import { LuArrowLeft } from 'react-icons/lu';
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

  const shareText = encodeURIComponent(post.title);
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
            <a href={`https://wa.me/?text=${shareText}%20${shareUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" title="Share on WhatsApp">
              <FaWhatsapp className="icon icon--brand" aria-hidden="true" />
            </a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" title="Share on Facebook">
              <FaFacebookF className="icon icon--brand" aria-hidden="true" />
            </a>
            <a href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X" title="Share on X">
              <FaXTwitter className="icon icon--brand" aria-hidden="true" />
            </a>
          </div>
          <Link to="/blog" className="button button--outline">
            <LuArrowLeft className="icon icon--sm" aria-hidden="true" /> All entries
          </Link>
        </footer>
      </article>
    </>
  );
}
