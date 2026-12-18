import { useState } from 'react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { FaInstagram } from 'react-icons/fa6';
import { LuClock, LuMail, LuMapPin, LuSend } from 'react-icons/lu';
import { toast } from 'sonner';
import { submitContact } from '../api/services';
import { site } from '../config/site';
import { PageHeader } from '../components/layout/PageHeader';
import { BotCheck } from '../components/ui/BotCheck';
import { Seo } from '../components/ui/Seo';
import { errorMessage } from '../lib/errors';
import styles from './ContactPage.module.css';

const EMPTY_FORM = { name: '', email: '', topic: '', message: '' };

const topics = [
  { value: 'purchase', label: 'Purchasing a piece' },
  { value: 'commission', label: 'Commission inquiry' },
  { value: 'merch', label: 'Editions or wholesale' },
  { value: 'press', label: 'Press or exhibition' },
  { value: 'other', label: 'Something else' },
];

const details = [
  { label: 'Email', icon: LuMail, value: site.email, href: `mailto:${site.email}` },
  { label: 'Instagram', icon: FaInstagram, brand: true, value: site.instagram.handle, href: site.instagram.url },
  { label: 'Studio', icon: LuMapPin, value: `${site.location} — visits by appointment` },
  { label: 'Response time', icon: LuClock, value: site.responseTime },
];

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [botCheck, setBotCheck] = useState({});
  const [attempt, setAttempt] = useState(0); // every attempt needs a fresh security check

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const result = await submitContact(form, botCheck);
      setForm(EMPTY_FORM);
      toast.success(result.delivery === 'email-client' ? 'Email draft opened' : 'Message sent', {
        description: result.delivery === 'email-client'
          ? 'Review the message in your email app, then send it to the studio.'
          : 'Thank you for reaching out. I will reply personally.',
      });
    } catch (requestError) {
      setError(errorMessage(requestError, 'Your message could not be sent. Please try again.'));
    } finally {
      setSubmitting(false);
      setBotCheck({});
      setAttempt((current) => current + 1);
    }
  };

  return (
    <>
      <Seo
        title="Contact the studio"
        description="Contact the studio about original works, commissions, editions or press. Every message receives a personal reply."
      />
      <PageHeader
        eyebrow="Contact"
        title="Start a conversation."
        description="Questions about a piece, a commission, wholesale or press? Send a note and I will reply personally."
      />

      <div className={`container section ${styles.layout}`}>
        <aside className={styles.info}>
          <dl className={styles.details}>
            {details.map(({ icon: Icon, ...detail }) => (
              <div key={detail.label}>
                <dt className="label icon-text">
                  <Icon className={clsx('icon icon--sm', detail.brand && 'icon--brand')} aria-hidden="true" />{detail.label}
                </dt>
                <dd>
                  {detail.href ? (
                    <a href={detail.href} target={detail.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                      {detail.value}
                    </a>
                  ) : detail.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className={styles.note}>
            <h2 className="h3">Commissions</h2>
            <p className="muted">
              I take on a limited number of commissions each year. Tell me about the space, scale and
              palette you have in mind, and we will take it from there.
            </p>
          </div>
        </aside>

        <form onSubmit={handleSubmit} className={`form ${styles.form}`}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="contact-name" className="form-label">Name</label>
              <input id="contact-name" className="form-field" required autoComplete="name" value={form.name} onChange={update('name')} />
            </div>
            <div className="field">
              <label htmlFor="contact-email" className="form-label">Email</label>
              <input id="contact-email" className="form-field" type="email" required autoComplete="email" value={form.email} onChange={update('email')} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="contact-topic" className="form-label">What is this about?</label>
            <select id="contact-topic" className="form-field" required value={form.topic} onChange={update('topic')}>
              <option value="" disabled>Choose a topic</option>
              {topics.map((topic) => <option key={topic.value} value={topic.value}>{topic.label}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="contact-message" className="form-label">Message</label>
            <textarea
              id="contact-message"
              className="form-field"
              required
              rows={7}
              placeholder="Tell me what you have in mind…"
              value={form.message}
              onChange={update('message')}
            />
          </div>

          <BotCheck key={attempt} onChange={setBotCheck} />
          <p className="form-hint">We use your details only to answer you. See our <Link to="/privacy">privacy notice</Link>.</p>
          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="button button--primary button--lg" disabled={submitting}>
            {submitting ? 'Sending…' : 'Send message'} <LuSend className="icon icon--sm" aria-hidden="true" />
          </button>
        </form>
      </div>
    </>
  );
}
