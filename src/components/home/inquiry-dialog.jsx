import { useId, useState } from 'react';
import { toast } from 'sonner';
import { submitInquiry } from '../../api/services';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
import styles from '../../styles/home/InquiryDialog.module.css';

export function InquiryDialog({
  itemTitle,
  itemMeta,
  triggerLabel = 'Inquire to buy',
  triggerClassName = '',
  triggerVariant = 'default',
}) {
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const closeDialog = () => {
    setOpen(false);
    setName('');
    setEmail('');
    setMessage('');
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const result = await submitInquiry({
        name,
        email,
        subject: `Inquiry about ${itemTitle}`,
        message: message || `I am interested in ${itemTitle}. Please share availability and delivery details.`,
      });
      closeDialog();
      toast.success(result.delivery === 'email-client' ? 'Email draft opened' : 'Inquiry sent', {
        description: result.delivery === 'email-client'
          ? 'Review the message in your email app, then send it to the studio.'
          : 'The Gallery Noir studio will reply within 2–3 business days.',
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'The studio inbox is unavailable right now. Please email studio@gallerynoir.art.');
    } finally {
      setSubmitting(false);
    }
  };

  const variantClass = {
    default: 'button--default',
    outline: 'button--outline',
    secondary: 'button--secondary',
    ghost: 'button--ghost',
  }[triggerVariant] || 'button--ghost';

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => nextOpen ? setOpen(true) : closeDialog()}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`button ${variantClass} ${triggerClassName}`.trim()}
      >
        {triggerLabel}
      </button>

      <DialogContent className={`dialog__panel--compact ${styles.inquiryDialog}`}>
        <div className="dialog__header">
          <p className="eyebrow">Collector inquiry</p>
          <DialogTitle>Ask about {itemTitle}</DialogTitle>
          <p className="dialog__description">
            {itemMeta || 'The studio will confirm availability, delivery and payment details personally.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className={styles.inquiryForm}>
          <div className={styles.inquiryField}>
            <label className="form-label" htmlFor={`${fieldId}-name`}>Name</label>
            <input
              id={`${fieldId}-name`}
              name="name"
              required
              autoComplete="name"
              placeholder="Your name"
              className="form-field"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className={styles.inquiryField}>
            <label className="form-label" htmlFor={`${fieldId}-email`}>Email</label>
            <input
              id={`${fieldId}-email`}
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@email.com"
              className="form-field"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className={styles.inquiryField}>
            <label className="form-label" htmlFor={`${fieldId}-message`}>Message <span>(optional)</span></label>
            <textarea
              id={`${fieldId}-message`}
              name="message"
              rows={4}
              placeholder="Tell the studio where the work would be delivered or what you would like to know."
              className="form-field form-field--textarea"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button type="submit" className="button button--default button--lg button--full" disabled={submitting}>
            {submitting ? 'Sending…' : 'Send inquiry'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
