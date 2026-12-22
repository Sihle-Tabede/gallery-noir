import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LuArrowUpRight, LuHeart, LuLayoutDashboard, LuLayoutGrid, LuLogOut, LuMail, LuPackage, LuShieldCheck, LuUserRound } from 'react-icons/lu';
import { changeEmail, changePassword, updateProfile } from '../api/services';
import { AccountOverview } from '../components/account/AccountOverview';
import { MyOrders } from '../components/account/MyOrders';
import { OtpForm } from '../components/auth/OtpForm';
import { PasswordField } from '../components/auth/PasswordField';
import { Seo } from '../components/ui/Seo';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { errorMessage } from '../lib/errors';
import styles from './AccountPage.module.css';

const sections = [
  { id: 'overview', label: 'Overview', icon: LuLayoutGrid },
  { id: 'profile', label: 'Personal details', icon: LuUserRound },
  { id: 'orders', label: 'My orders', icon: LuPackage },
  { id: 'security', label: 'Password & security', icon: LuShieldCheck },
  { id: 'email', label: 'Email address', icon: LuMail },
  { id: 'collection', label: 'My collection', icon: LuHeart },
];

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('');

export default function AccountPage() {
  const { user, setUser, logout } = useAuth();
  const { count } = useWishlist();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const active = sections.some((section) => section.id === params.get('section')) ? params.get('section') : 'overview';

  // Drafts live here so they survive switching between sections.
  const [name, setName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone || '');
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const perform = async (action, success) => {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      setNotice({ text: success });
    } catch (error) {
      setNotice({ error: true, text: errorMessage(error, 'Please try again.') });
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = (event) => {
    event.preventDefault();
    perform(async () => setUser(await updateProfile({ full_name: name, phone })), 'Your profile has been updated.');
  };

  const savePassword = (event) => {
    event.preventDefault();
    perform(async () => {
      if (newPassword !== confirmPassword) throw new Error('Passwords do not match.');
      setUser(await changePassword(currentPassword, newPassword));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }, 'Password updated. Your other sessions have been signed out.');
  };

  const requestEmailChange = (event) => {
    event.preventDefault();
    perform(async () => setChallenge(await changeEmail(newEmail, emailPassword)), 'Check your new inbox for a verification code.');
  };

  const resendEmailCode = async () => {
    const next = await changeEmail(newEmail, emailPassword);
    setChallenge(next);
    return next;
  };

  const emailVerified = () => {
    setChallenge(null);
    setNewEmail('');
    setEmailPassword('');
    setNotice({ text: 'Your new email is verified. Other sessions have been signed out.' });
  };

  const signOut = () => perform(async () => {
    await logout();
    navigate('/login');
  }, 'Signed out.');

  return (
    <section className="container section">
      <Seo title="My account" noindex />

      <header className={styles.header}>
        <p className="eyebrow">Your collector space</p>
        <h1 className="h1">Welcome, {user.full_name.split(' ')[0]}.</h1>
        <ul className={styles.summary}>
          <li><LuShieldCheck className="icon icon--sm" aria-hidden="true" /> {user.email_verified_at ? 'Email verified' : 'Email verification pending'}</li>
          <li><LuHeart className="icon icon--sm" aria-hidden="true" /> {count} saved {count === 1 ? 'work' : 'works'}</li>
          <li><LuUserRound className="icon icon--sm" aria-hidden="true" /> {user.role === 'admin' ? 'Studio administrator' : 'Collector'}</li>
        </ul>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.identity}>
            <span className={styles.avatar} aria-hidden="true">{initials(user.full_name)}</span>
            <div>
              <strong>{user.full_name}</strong>
              <small>{user.email}</small>
            </div>
          </div>

          <nav aria-label="Account" className={styles.nav}>
            {user.role === 'admin' && (
              <Link to="/admin">
                <LuLayoutDashboard className="icon icon--sm" aria-hidden="true" />Studio admin
              </Link>
            )}
            {sections.map(({ id, label, icon: Icon }) => (
              <Link key={id} to={`?section=${id}`} aria-current={active === id ? 'page' : undefined}>
                <Icon className="icon icon--sm" aria-hidden="true" />{label}
              </Link>
            ))}
            <Link to="/wishlist">
              <LuHeart className="icon icon--sm" aria-hidden="true" />View my wishlist <span className={styles.count}>{count}</span>
            </Link>
            <Link to="/gallery">
              <LuArrowUpRight className="icon icon--sm" aria-hidden="true" />Explore the gallery
            </Link>
          </nav>

          <button type="button" className={styles.signOut} disabled={busy} onClick={signOut}>
            <LuLogOut className="icon icon--sm" aria-hidden="true" />Sign out on all devices
          </button>
        </aside>

        <div className={active === 'overview' ? `${styles.panel} ${styles.panelWide}` : styles.panel}>
          {notice && (
            <p className={notice.error ? 'form-error' : 'form-success'} role={notice.error ? 'alert' : 'status'}>
              {notice.text}
            </p>
          )}

          {active === 'profile' && (
            <form onSubmit={saveProfile}>
              <fieldset disabled={busy} className="form">
                <legend className={styles.legend}><h2 className="h3">Personal details</h2></legend>
                <div className="field">
                  <label htmlFor="profile-name" className="form-label">Full name</label>
                  <input id="profile-name" className="form-field" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={120} autoComplete="name" required />
                </div>
                <div className="field">
                  <label htmlFor="profile-phone" className="form-label">Mobile number</label>
                  <input id="profile-phone" className="form-field" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} pattern="0[0-9]{9}" maxLength={10} autoComplete="tel" required />
                  <p className="form-hint">South African format: 10 digits beginning with 0.</p>
                </div>
                <div className="field">
                  <span className="form-label">Email</span>
                  <p>{user.email} · <Link to="?section=email" className={styles.textLink}>Change</Link></p>
                </div>
                <button className="button button--primary">Save details</button>
              </fieldset>
            </form>
          )}

          {active === 'security' && (
            <form onSubmit={savePassword}>
              <fieldset disabled={busy} className="form">
                <legend className={styles.legend}><h2 className="h3">Password & security</h2></legend>
                <PasswordField id="current-password" label="Current password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" />
                <PasswordField id="new-password" label="New password" strength value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={72} autoComplete="new-password" userInputs={[user.email, user.full_name]} />
                <PasswordField id="new-confirm" label="Confirm new password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" />
                <button className="button button--primary">Update password</button>
              </fieldset>
            </form>
          )}

          {active === 'email' && (challenge ? (
            <OtpForm challenge={challenge} email={newEmail} onResend={resendEmailCode} onCancel={() => setChallenge(null)} onComplete={emailVerified} />
          ) : (
            <form onSubmit={requestEmailChange}>
              <fieldset disabled={busy} className="form">
                <legend className={styles.legend}><h2 className="h3">Change email</h2></legend>
                <p className="muted">Confirm your password, then verify your new address. Your current email stays active until verification.</p>
                <div className="field">
                  <label htmlFor="new-email" className="form-label">New email address</label>
                  <input id="new-email" className="form-field" type="email" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} required />
                </div>
                <PasswordField id="email-password" label="Current password" value={emailPassword} onChange={(event) => setEmailPassword(event.target.value)} autoComplete="current-password" />
                <button className="button button--primary">Verify new email</button>
              </fieldset>
            </form>
          ))}

          {active === 'overview' && <AccountOverview />}

          {active === 'orders' && <MyOrders />}

          {active === 'collection' && (
            <div className="form">
              <h2 className="h3">A collection that feels like you.</h2>
              <p className="muted">Keep your favourite works together, revisit their details and contact the studio when a piece speaks to you.</p>
              <Link className="button button--primary" to="/wishlist">Browse saved works ({count})</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
