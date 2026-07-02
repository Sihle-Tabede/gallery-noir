// src/components/ui/loading-spinner.jsx
import React from 'react';
import styles from '../../styles/ui/loading-spinner.module.css';

export const LoadingSpinner = ({ 
  message = 'Loading...', 
  size = 'medium', // small, medium, large
  fullPage = false 
}) => {
  const sizeClass = {
    small: styles.spinnerSmall,
    medium: styles.spinnerMedium,
    large: styles.spinnerLarge,
  }[size] || styles.spinnerMedium;

  if (fullPage) {
    return (
      <div className={styles.fullPageContainer}>
        <div className={styles.spinnerContainer}>
          <div className={`${styles.spinner} ${sizeClass}`}>
            <div className={styles.spinnerCircle}></div>
          </div>
          {message && <p className={styles.message}>{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.spinnerContainer}>
      <div className={`${styles.spinner} ${sizeClass}`}>
        <div className={styles.spinnerCircle}></div>
      </div>
      {message && <p className={styles.message}>{message}</p>}
    </div>
  );
};

export default LoadingSpinner;