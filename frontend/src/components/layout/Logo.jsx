/**
 * The Gallery Noir mark: a cream disc slipping into shadow beside a gold sun.
 * The crescent takes the text colour and the sun the accent, so it adapts to any tone.
 * Decorative by default: the link or heading around it carries the name.
 */
export function Logo({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M31.73 9.01 A24 24 0 1 0 54.91 35.09 A18 18 0 1 1 31.73 9.01 Z" fill="currentColor" />
      <circle cx="47" cy="17" r="4.5" fill="var(--accent)" />
    </svg>
  );
}
