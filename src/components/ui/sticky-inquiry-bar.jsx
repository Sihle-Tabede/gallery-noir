import { useState, useEffect, useRef } from 'react';
import { InquiryDialog } from '../home/inquiry-dialog';
import styles from '../../styles/ui/StickyInquiryBar.module.css';

export function StickyInquiryBar({ item, triggerLabel = 'Inquire to buy' }) {
  const [isVisible, setIsVisible] = useState(false);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      // Show when scrolled past 40% of the page
      setIsVisible(
        scrollY > windowHeight * 0.4 && 
        scrollY < documentHeight - windowHeight * 1.2
      );
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!item) return null;

  return (
    <>
      <div ref={triggerRef} />
      <div className={`${styles.stickyBar} ${isVisible ? styles.stickyBarVisible : ''}`}>
        <div className={styles.stickyBarContent}>
          <div className={styles.stickyBarInfo}>
            <span className={styles.stickyBarTitle}>{item.title}</span>
            <span className={styles.stickyBarPrice}>{item.price || 'Price on request'}</span>
          </div>
          <InquiryDialog
            itemTitle={item.title}
            itemMeta={`${item.medium} · ${item.dimensions} · ${item.price}`}
            triggerLabel={triggerLabel}
            triggerVariant={item.status === 'available' ? 'default' : 'outline'}
          />
        </div>
      </div>
    </>
  );
}