import { Link } from 'react-router-dom';
import { Seo } from '../components/ui/Seo';

/** 404 page, also used for catalogue items that no longer exist. */
export default function NotFoundPage({
  eyebrow = '404 · Off the wall',
  title = 'This page is not in the collection.',
  description = 'The work may have moved, or the address may be incomplete.',
  action = { to: '/gallery', label: 'Return to the gallery' },
}) {
  return (
    <section className="container section">
      <Seo title="Not found" noindex />
      <div className="empty-state">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h1">{title}</h1>
        <p className="lead">{description}</p>
        <Link to={action.to} className="button button--primary button--lg">{action.label}</Link>
      </div>
    </section>
  );
}
