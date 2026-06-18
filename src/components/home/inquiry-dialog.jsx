import { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import styles from '../../styles/home/InquiryDialog.module.css';

export function InquiryDialog({
  itemTitle,
  itemMeta,
  triggerLabel = 'Inquire to buy',
  triggerClassName,
  triggerVariant = 'default',
}) {
  const [open, setOpen] = useState(false);

  const openDialog = () => setOpen(true);
  const closeDialog = () => setOpen(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    closeDialog();
    toast.success('Inquiry sent', {
      description: `Thanks for your interest in "${itemTitle}". Mara will reply within 1–2 business days.`,
    });
  };

  // Map trigger variant to button classes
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
      {/* Trigger Button */}
      <button
        onClick={openDialog}
        className={`button ${variantClass} ${triggerClassName || ''}`}
      >
        {triggerLabel}
      </button>

      {/* Modal */}
      {open && (
        <>
          <div
            className="dialog__overlay"
            onClick={handleOverlayClick}
            style={{ zIndex: 100 }}
          />
          <div
            className={`dialog__panel dialog__panel--compact ${styles.inquiryDialog}`}
            style={{ zIndex: 101 }}
          >
            {/* Close button */}
            <button
              className="button button--icon dialog__close"
              onClick={closeDialog}
              aria-label="Close dialog"
            >
              <X className="icon" />
            </button>

            {/* Header */}
            <div className="dialog__header">
              <h2 className="dialog__title">Inquire about {itemTitle}</h2>
              <p className="dialog__description">
                {itemMeta ||
                  'Send a quick message and the studio will get back to you with availability, shipping and payment details.'}
              </p>
            </div>

            {/* Form */}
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
                />
              </div>
              <button type="submit" className={styles.inquirySubmit}>
                Send inquiry
              </button>
            </form>
          </div>
        </>
      )}
    </>
  );
}