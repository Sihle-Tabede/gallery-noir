import { useState } from 'react';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import styles from '../../styles/ui/Newsletter.module.css';

export function Newsletter({ variant = 'footer', className = '' }) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    
    // Simulate API call – replace with your actual endpoint
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success('You\'re in! 🎨', {
        description: 'Welcome to the Gallery Noir studio list. Pongolas and early access, straight to your inbox.',
      });
      setEmail('');
    } catch (error) {
      toast.error('Something went wrong', {
        description: 'Please try again or contact us directly.',
      });
    } finally {
      setIsSubmitting(false);
    }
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
          disabled={isSubmitting}
        />
        <button
          type="submit"
          className={styles.newsletterButton}
          disabled={isSubmitting}
        >
          {isSubmitting ? '…' : <Send size={18} />}
        </button>
      </form>
    </div>
  );
}