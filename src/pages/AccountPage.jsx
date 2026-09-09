import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Heart, UserRound, Mail, LogOut, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../hooks/useWishlist';
import { changeEmail, changePassword, updateProfile } from '../api/services';
import { PasswordField } from '../components/ui/password-field';
import { OtpForm } from '../components/ui/otp-form';
import styles from '../styles/AuthPage.module.css';
export default function AccountPage() {
  const { user, setUser, logout } = useAuth(); const { count } = useWishlist(); const navigate = useNavigate();
  const [params] = useSearchParams();
  const active = ['profile', 'security', 'email', 'collection'].includes(params.get('section')) ? params.get('section') : 'profile';
  const sections = [{ id: 'profile', label: 'Personal details', icon: UserRound }, { id: 'security', label: 'Password & security', icon: ShieldCheck }, { id: 'email', label: 'Email address', icon: Mail }, { id: 'collection', label: 'My collection', icon: Heart }];
  const [name, setName] = useState(user.full_name); const [phone, setPhone] = useState(user.phone || '');
  const [email, setEmail] = useState(''); const [emailPassword, setEmailPassword] = useState('');
  const [current, setCurrent] = useState(''); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState('');
  const [challenge, setChallenge] = useState(null); const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(null);
  const perform = async (action, success) => { setBusy(true); setNotice(null); try { await action(); setNotice({ text: success }); } catch (e) { setNotice({ error: true, text: e.response?.data?.message || e.message || 'Please try again.' }); } finally { setBusy(false); } };
  return <section className={`container container--wide section--lg ${styles.accountPage}`}>
    <p className="eyebrow">Your private collector space</p><h1 className="page-title">Welcome, {user.full_name.split(' ')[0]}.</h1>
    <div className={styles.accountSummary}><span><ShieldCheck size={18} /> {user.email_verified_at ? 'Email verified' : 'Email verification pending'}</span><Link to="/wishlist"><Heart size={18} /> Wishlist · {count}</Link><span><UserRound size={18} /> {user.role === 'admin' ? 'Studio administrator' : 'Collector'}</span></div>
    <div className={styles.accountLayout}>
      <aside className={styles.accountSidebar}>
        <div className={styles.collectorIdentity}><span className={styles.collectorAvatar} aria-hidden="true">{user.full_name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('')}</span><strong>{user.full_name}</strong><small>{user.email}</small></div>
        <nav aria-label="Account navigation" className={styles.accountNav}>
          {sections.map(({ id, label, icon: Icon }) => <Link key={id} to={`?section=${id}`} aria-current={active === id ? 'page' : undefined}><Icon size={18} aria-hidden="true" />{label}</Link>)}
          <Link to="/wishlist"><Heart size={18} aria-hidden="true" />View my wishlist <span className={styles.wishlistCount}>{count}</span></Link>
          <Link to="/gallery"><ArrowUpRight size={18} aria-hidden="true" />Explore the gallery</Link>
        </nav>
        <button type="button" className={styles.sidebarLogout} disabled={busy} onClick={() => perform(async () => { await logout(); navigate('/login'); }, 'Signed out.')}><LogOut size={18} aria-hidden="true" />Sign out on all devices</button>
      </aside>
      <div className={styles.accountContent}>
    {notice && <p className={notice.error ? 'error-message' : styles.successNotice} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
    <div className={styles.accountGrid}>
      {active === 'profile' && <form className={styles.authCard} onSubmit={e => { e.preventDefault(); perform(async () => setUser(await updateProfile({ full_name: name, phone })), 'Your profile has been updated.'); }}>
        <fieldset disabled={busy} className={styles.authForm}><legend><h2>Personal details</h2></legend>
          <label htmlFor="profile-name">Full name</label><input id="profile-name" className="form-field" value={name} onChange={e => setName(e.target.value)} minLength={2} maxLength={120} autoComplete="name" required />
          <label htmlFor="profile-phone">Mobile number</label><input id="profile-phone" className="form-field" type="tel" value={phone} onChange={e => setPhone(e.target.value)} pattern="0[0-9]{9}" maxLength={10} autoComplete="tel" required />
          <p className={styles.fieldHint}>South African format: 10 digits beginning with 0.</p><p>Email: {user.email}</p>
          <button className="button button--default">Save details</button>
        </fieldset>
      </form>}
      {active === 'security' && <form className={styles.authCard} onSubmit={e => { e.preventDefault(); perform(async () => { if (password !== confirm) throw new Error('Passwords do not match.'); setUser(await changePassword(current, password)); setCurrent(''); setPassword(''); setConfirm(''); }, 'Password updated. Your other sessions have been signed out.'); }}>
        <fieldset disabled={busy} className={styles.authForm}><legend><h2>Password & security</h2></legend>
          <PasswordField id="current-password" label="Current password" value={current} onChange={e => setCurrent(e.target.value)} autoComplete="current-password" />
          <PasswordField id="new-password" label="New password" strength value={password} onChange={e => setPassword(e.target.value)} minLength={8} maxLength={72} autoComplete="new-password" userInputs={[user.email, user.full_name]} />
          <PasswordField id="new-confirm" label="Confirm new password" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" />
          <button className="button button--default">Update password</button>
        </fieldset>
      </form>}
      {active === 'email' && <div className={styles.authCard}>{challenge ? <OtpForm challenge={challenge} email={email} onResend={async () => { const next = await changeEmail(email, emailPassword); setChallenge(next); return next; }} onCancel={() => setChallenge(null)} onComplete={() => { setChallenge(null); setEmail(''); setEmailPassword(''); setNotice({text:'Your new email is verified. Other sessions have been signed out.'}); }} /> :
        <form onSubmit={e => { e.preventDefault(); perform(async () => setChallenge(await changeEmail(email, emailPassword)), 'Check your new email for a verification code.'); }}>
          <fieldset disabled={busy} className={styles.authForm}><legend><h2>Change email</h2></legend><p>Confirm your password, then verify your new address. Your current email stays active until verification.</p>
            <label htmlFor="new-email">New email address</label><input id="new-email" className="form-field" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            <PasswordField id="email-password" label="Current password" value={emailPassword} onChange={e => setEmailPassword(e.target.value)} autoComplete="current-password" />
            <button className="button button--outline">Verify new email</button>
          </fieldset>
        </form>}
      </div>}
      {active === 'collection' && <div className={styles.authCard}><h2>A collection that feels like you.</h2><p>Keep your favourite works together, revisit their details and contact the studio when a piece speaks to you.</p><Link className="button button--default" to="/wishlist">Browse saved works ({count})</Link>
      </div>}
    </div>
      </div>
    </div>
  </section>;
}
