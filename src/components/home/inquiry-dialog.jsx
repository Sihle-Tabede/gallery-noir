import { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { submitInquiry } from '../../api/services'; // ✅ Added
import styles from '../../styles/home/InquiryDialog.module.css';

export function InquiryDialog({
  itemTitle,
  itemMeta,
  triggerLabel = 'Inquire to buy',
  triggerClassName,
  triggerVariant = 'default',
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const openDialog = () => setOpen(true);
  const closeDialog = () => {
    setOpen(false);
    setName('');
    setEmail('');
    setMessage('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await submitInquiry(email, `Inquiry about ${itemTitle}`, message);
      closeDialog();
      toast.success('Inquiry sent', {
        description: `Thanks for your interest in "${itemTitle}". Mara will reply within 1–2 business days.`,
      });
    } catch (err) {
      console.error('Inquiry submit error:', err);
      setError(err.response?.data?.message || 'Failed to send inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const variantClass =
    triggerVariant === 'default'
      ? 'button--default'
      : triggerVariant === 'outline'
      ? 'button--outline'
      : triggerVariant === 'secondary'
      ? 'button--secondary'
      : 'button--ghost';

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) closeDialog();
  };

  return (
    <>
      <button
        onClick={openDialog}
        className={`button ${variantClass} ${triggerClassName || ''}`}
      >
        {triggerLabel}
      </button>

      {open && (
        <>
          <div className="dialog__overlay" onClick={handleOverlayClick} />
          <div className={`dialog__panel dialog__panel--compact ${styles.inquiryDialog}`}>
            <button
              className="button button--icon dialog__close"
              onClick={closeDialog}
              aria-label="Close dialog"
            >
              <X className="icon" />
            </button>

            <div className="dialog__header">
              <h2 className="dialog__title">Inquire about {itemTitle}</h2>
              <p className="dialog__description">
                {itemMeta ||
                  'Send a quick message and the studio will get back to you with availability, shipping and payment details.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className={styles.inquiryForm}>
              <div className={styles.inquiryField}>
                <label className={styles.inquiryLabel} htmlFor="inq-name">
                  Name
                </label>
                <input
                  id="inq-name"
                  name="name"
                  required
                  placeholder="Your name"
                  className={styles.inquiryInput}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className={styles.inquiryField}>
                <label className={styles.inquiryLabel} htmlFor="inq-email">
                  Email
                </label>
                <input
                  id="inq-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@email.com"
                  className={styles.inquiryInput}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className={styles.inquiryField}>
                <label className={styles.inquiryLabel} htmlFor="inq-message">
                  Message
                </label>
                <textarea
                  id="inq-message"
                  name="message"
                  rows={3}
                  placeholder={`I'm interested in "${itemTitle}". Is it still available?`}
                  className={styles.inquiryTextarea}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              {error && <p className="error-message" style={{ color: 'var(--destructive)' }}>{error}</p>}
              <button 
                type="submit" 
                className={styles.inquirySubmit}
                disabled={submitting}
              >
                {submitting ? 'Sending...' : 'Send inquiry'}
              </button>
            </form>
          </div>
        </>
      )}
    </>
  );
}