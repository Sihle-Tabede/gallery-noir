// src/pages/RegisterPage/RegisterPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../../api/services';
import { useAuth } from '../../context/AuthContext'; // ✅ Integrated
import styles from '../../styles/RegisterPage/RegisterPage.module.css';

// Password strength helper
const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  return score; // 0-4
};

const getStrengthLabel = (score) => {
  switch (score) {
    case 0: return { label: 'Very Weak', color: 'var(--destructive)' };
    case 1: return { label: 'Weak', color: '#e67e22' };
    case 2: return { label: 'Fair', color: '#f1c40f' };
    case 3: return { label: 'Good', color: '#2ecc71' };
    case 4: return { label: 'Strong', color: '#27ae60' };
    default: return { label: '', color: 'var(--muted)' };
  }
};

const RegisterPage = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth(); // ✅ AuthContext login function

  // Password strength
  const strengthScore = getPasswordStrength(password);
  const strengthInfo = getStrengthLabel(strengthScore);
  const strengthPercent = (strengthScore / 4) * 100;

  // Phone validation
  const handlePhoneChange = (e) => {
    const value = e.target.value;
    const digits = value.replace(/\D/g, '').slice(0, 10);
    setPhone(digits);
  };

  const isPhoneValid = phone.length === 10;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Phone validation
    if (!isPhoneValid) {
      setError('Phone number must be exactly 10 digits.');
      return;
    }

    // Passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Password strength (optional)
    if (strengthScore < 2) {
      setError('Please choose a stronger password (at least Fair)');
      return;
    }

    setLoading(true);

    try {
      const fullName = `${firstName} ${lastName}`.trim();
      // 1. Call the API service
      const user = await registerUser(email, password, fullName, phone);
      // 2. Update the global auth state via AuthContext
      // Since login expects email/password, we can log them in directly.
      // Alternatively, we could set the user manually if AuthContext had a setUser method.
      await login(email, password);
      // 3. Redirect to home
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.registerPage}>
      <div className="container container--medium" style={{ paddingBlock: '3rem' }}>
        <div className={styles.registerCard}>
          <div className={styles.registerHeader}>
            <span className="eyebrow">Join the Noir</span>
            <h1 className="section-title" style={{ marginTop: '0.25rem' }}>
              Create Account
            </h1>
            <p className="section-lead" style={{ marginTop: '0.5rem' }}>
              Become part of the Gallery-Noir community.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="stack stack--lg">
            {/* Two-column for First & Last Name */}
            <div className={styles.nameRow}>
              <div className="stack stack--sm" style={{ flex: 1 }}>
                <label htmlFor="firstName" className="form-label">First Name</label>
                <input
                  id="firstName"
                  type="text"
                  className="form-field"
                  placeholder="Jane"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="stack stack--sm" style={{ flex: 1 }}>
                <label htmlFor="lastName" className="form-label">Last Name</label>
                <input
                  id="lastName"
                  type="text"
                  className="form-field"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="stack stack--sm">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                id="email"
                type="email"
                className="form-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="stack stack--sm">
              <label htmlFor="phone" className="form-label">Phone Number</label>
              <input
                id="phone"
                type="tel"
                className={`form-field ${phone && !isPhoneValid ? styles.invalid : ''}`}
                placeholder="082 123 4567 (10 digits)"
                value={phone}
                onChange={handlePhoneChange}
                required
              />
              {phone && !isPhoneValid && (
                <p className={styles.errorMessage} style={{ marginTop: '0.25rem' }}>
                  Phone must be exactly 10 digits (numbers only).
                </p>
              )}
            </div>

            <div className="stack stack--sm">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                id="password"
                type="password"
                className="form-field"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (!passwordTouched) setPasswordTouched(true);
                }}
                onBlur={() => setPasswordTouched(true)}
                minLength="8"
                required
              />
              {password && (
                <div className={styles.passwordStrength}>
                  <div className={styles.strengthBar}>
                    <div
                      className={styles.strengthFill}
                      style={{
                        width: `${strengthPercent}%`,
                        backgroundColor: strengthInfo.color,
                      }}
                    />
                  </div>
                  <span className={styles.strengthLabel} style={{ color: strengthInfo.color }}>
                    {strengthInfo.label}
                  </span>
                </div>
              )}
            </div>

            <div className="stack stack--sm">
              <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                className="form-field"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {passwordTouched && confirmPassword && password !== confirmPassword && (
                <p className={styles.errorMessage} style={{ marginTop: '0.25rem' }}>
                  Passwords do not match
                </p>
              )}
            </div>

            {error && <p className={styles.errorMessage}>{error}</p>}

            <button
              type="submit"
              className="button button--default button--lg button--full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="icon icon--spin">⟳</span> Registering…
                </>
              ) : (
                'Create Account'
              )}
            </button>

            <p className={styles.loginLink}>
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;