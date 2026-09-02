import { useState } from 'react';
import { toast } from 'sonner';
import { Mail, MapPin, AtSign, Clock } from 'lucide-react';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { submitContact } from '../../api/services';
import styles from '../../styles/app/ContactPage.module.css';

const details = [
  { icon: Mail, label: 'Email', value: 'studio@gallerynoir.art' },
  { icon: MapPin, label: 'Studio', value: 'KZN, Pongola — visits by appointment' },
  { icon: AtSign, label: 'Instagram', value: '@mncaerh_simelane' },
  { icon: Clock, label: 'Response time', value: 'Within 2–3 business days' },
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const result = await submitContact({ name, email, topic, message });
      setName('');
      setEmail('');
      setTopic('');
      setMessage('');
      toast.success(result.delivery === 'email-client' ? 'Email draft opened' : 'Message sent', {
        description: result.delivery === 'email-client'
          ? 'Review the message in your email app, then send it to the studio.'
          : "Thanks for reaching out — I'll get back to you soon.",
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SEO
        title="Contact the studio"
        description="Reach out to the studio for inquiries about original works, commissions, merch, or press. I personally reply to every message."
        url="https://gallery-noir.art/contact"
      />
      <div className={styles.contactPage}>
        <PageHeader
          eyebrow="Contact"
          title="Start a conversation."
          description="Questions about a piece, a commission, wholesale, or press? Send a note and I'll personally reply."
        />

        <div className={`container container--medium ${styles.contactPage__layout}`}>
          <div className={styles.contactPage__info}>
            <div className={styles.contactPage__details}>
              {details.map((d) => (
                <div key={d.label} className={styles.contactPage__detail}>
                  <span className={styles.contactPage__icon}>
                    <d.icon className="icon" aria-hidden="true" />
                  </span>
                  <div>
                    <p className={styles.contactPage__meta}>{d.label}</p>
                    <p>{d.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.contactPage__note}>
              <h2 className={styles.contactPage__noteTitle}>
                Commissions
              </h2>
              <p className={styles.contactPage__noteText}>
                I take on a limited number of commissions each year. Tell me about the space,
                scale, and palette you have in mind and we&apos;ll take it from there.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className={styles.contactPage__form}>
            <div className={styles.contactPage__row}>
              <div className={styles.contactPage__field}>
                <label htmlFor="name" className="form-label">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  placeholder="Your name"
                  className="form-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className={styles.contactPage__field}>
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@email.com"
                  className="form-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.contactPage__field}>
              <label htmlFor="topic" className="form-label">
                What&apos;s this about?
              </label>
              <select
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className={styles.contactPage__select}
                required
              >
                <option value="">Choose a topic</option>
                <option value="purchase">Purchasing a piece</option>
                <option value="commission">Commission inquiry</option>
                <option value="merch">Merch / wholesale</option>
                <option value="press">Press / exhibition</option>
                <option value="other">Something else</option>
              </select>
            </div>

            <div className={styles.contactPage__field}>
              <label htmlFor="message" className="form-label">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={6}
                placeholder="Tell me what you have in mind..."
                className="form-field form-field--textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {error && <p className="error-message" role="alert">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="button button--default button--lg button--full"
            >
              {submitting ? 'Sending...' : 'Send message'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
