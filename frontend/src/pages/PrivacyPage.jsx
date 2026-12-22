import { site } from '../config/site';
import { PageHeader } from '../components/layout/PageHeader';
import { Seo } from '../components/ui/Seo';

const mailto = <a href={`mailto:${site.email}`}>{site.email}</a>;

/** Describes what the code actually does. Update it whenever the site starts handling data differently. */
export default function PrivacyPage() {
  return (
    <>
      <Seo title="Privacy" description={`How ${site.name} handles your personal information.`} />
      <PageHeader
        eyebrow="Privacy"
        title="Your information."
        description="What this site collects, why, and how to have it corrected or deleted. No advertising and no tracking."
      />

      <div className="container container--narrow section--tight prose">
        <h2 className="h3">Who is responsible</h2>
        <p>{site.name}, the studio of {site.artist} in {site.location}, South Africa. For anything about your information, write to {mailto}.</p>

        <h2 className="h3">What we collect, and why</h2>
        <ul>
          <li><strong>Messages and inquiries:</strong> your name, email address and what you write, so the studio can answer you.</li>
          <li><strong>The collector list:</strong> your email address, to tell you about new work. Ask to be removed at any time.</li>
          <li><strong>An account, if you create one:</strong> your name, email address, mobile number and saved works. Your password is stored only as a one-way hash, so nobody can read it.</li>
          <li><strong>Security records:</strong> events such as failed sign-ins, with your address scrambled into a code, to protect the site from abuse.</li>
        </ul>
        <p>We do not sell your information or use it for advertising. The site sets no tracking cookies; while you are signed in, your browser keeps a session key that disappears when you close the tab.</p>

        <h2 className="h3">Who processes it for us</h2>
        <ul>
          <li><strong>Render</strong> hosts the site and its database, in Germany.</li>
          <li><strong>Brevo</strong> (or Resend) delivers our emails, including order confirmations and updates.</li>
          <li><strong>Cloudflare</strong> carries the site’s traffic and may check that a form is sent by a person.</li>
          <li><strong>Have I Been Pwned</strong> tells us whether a new password has leaked elsewhere. It receives only a small fragment of a scrambled code, never the password.</li>
        </ul>
        <p>Some of these services operate outside South Africa.</p>

        <h2 className="h3">How long we keep it</h2>
        <p>Messages are kept while we are in contact with you and as long as a sale or commission requires. Account details are kept until you ask us to delete the account.</p>

        <h2 className="h3">Your rights</h2>
        <p>Under South Africa’s Protection of Personal Information Act (POPIA) you may ask what we hold about you, have it corrected or deleted, and object to its use. Write to {mailto}. If our answer does not satisfy you, you can complain to the <a href="https://inforegulator.org.za" target="_blank" rel="noreferrer">Information Regulator</a>.</p>

        <p className="meta">Last updated: 23 December 2026</p>
      </div>
    </>
  );
}
