import { useState } from 'react';
import { Send } from 'lucide-react';
import styles from '../../styles/ui/Newsletter.module.css';

export function Newsletter({ variant = 'footer', className = '' }) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;

    const subject = encodeURIComponent('Join the Gallery Noir collector list');
    const body = encodeURIComponent(`Please add ${email} to the Gallery Noir collector list.`);
    window.location.href = `mailto:studio@gallerynoir.art?subject=${subject}&body=${body}`;
    setEmail('');
  };

  const isFooter = variant === 'footer';

  return (
    <div className={`${styles.newsletter} ${isFooter ? styles.newsletterFooter : styles.newsletterStandalone} ${className}`}>
      {!isFooter && (
        <>
          <h3 className={styles.newsletterTitle}>Join the studio list</h3>
          <p className={styles.newsletterDescription}>
            New works, studio visits, and early access to merch drops.
          </p>
        </>
      )}
      <form onSubmit={handleSubmit} className={styles.newsletterForm}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          className={styles.newsletterInput}
        />
        <button
          type="submit"
          className={styles.newsletterButton}
          aria-label="Request to join the collector list"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
