import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import clsx from 'clsx';
import { submitInquiry } from '../../api/services';
import { site } from '../../config/site';
import { errorMessage } from '../../lib/errors';
import { BotCheck } from '../ui/BotCheck';
import { Dialog, DialogContent, DialogTitle } from '../ui/Dialog';

const EMPTY_FORM = { name: '', email: '', message: '' };

/** A button that opens a short collector inquiry form about one item. */
export function InquiryDialog({ itemTitle, itemMeta, triggerLabel = 'Inquire', variant = 'primary', className }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [botCheck, setBotCheck] = useState({});
  const [attempt, setAttempt] = useState(0); // every attempt needs a fresh security check

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setForm(EMPTY_FORM);
      setError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const result = await submitInquiry({
        name: form.name,
        email: form.email,
        subject: `Inquiry about ${itemTitle}`,
        message: form.message || `I am interested in ${itemTitle}. Please share availability and delivery details.`,
      }, botCheck);
      handleOpenChange(false);
      toast.success(result.delivery === 'email-client' ? 'Email draft opened' : 'Inquiry sent', {
        description: result.delivery === 'email-client'
          ? 'Review the message in your email app, then send it to the studio.'
          : `The studio will reply ${site.responseTime.toLowerCase()}.`,
      });
    } catch (requestError) {
      setError(errorMessage(requestError, `The studio inbox is unavailable right now. Please email ${site.email}.`));
    } finally {
      setSubmitting(false);
      setBotCheck({});
      setAttempt((current) => current + 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <button type="button" className={clsx('button', `button--${variant}`, className)} onClick={() => setOpen(true)}>
        {triggerLabel}
      </button>

      <DialogContent>
        <div className="form">
          <div className="dialog__header">
            <p className="eyebrow">Collector inquiry</p>
            <DialogTitle>{itemTitle}</DialogTitle>
            <p className="meta">
              {itemMeta || 'The studio will confirm availability, delivery and payment details personally.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="form">
            <div className="form-row">
              <div className="field">
                <label className="form-label" htmlFor={`${id}-name`}>Name</label>
                <input id={`${id}-name`} className="form-field" required autoComplete="name" value={form.name} onChange={update('name')} />
              </div>
              <div className="field">
                <label className="form-label" htmlFor={`${id}-email`}>Email</label>
                <input id={`${id}-email`} className="form-field" type="email" required autoComplete="email" value={form.email} onChange={update('email')} />
              </div>
            </div>
            <div className="field">
              <label className="form-label" htmlFor={`${id}-message`}>Message <span>(optional)</span></label>
              <textarea
                id={`${id}-message`}
                rows={4}
                className="form-field"
                placeholder="Where would the work be delivered, or what would you like to know?"
                value={form.message}
                onChange={update('message')}
              />
            </div>
            <BotCheck key={attempt} onChange={setBotCheck} />
            <p className="form-hint">We use your details only to answer you. See our <Link to="/privacy">privacy notice</Link>.</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button--primary button--lg button--block" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send inquiry'}
            </button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
