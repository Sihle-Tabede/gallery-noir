import { useEffect, useRef } from 'react';

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptPromise;
const loadTurnstile = () => {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.turnstile);
    script.onerror = () => {
      scriptPromise = undefined; // allow another try
      reject(new Error('Turnstile could not load'));
    };
    document.head.append(script);
  });
  return scriptPromise;
};

/**
 * Keeps scripts out of the public forms. Renders a field people never see, and Cloudflare
 * Turnstile when VITE_TURNSTILE_SITE_KEY is set. `onChange` receives the fields to submit and
 * must be stable. Tokens work once: change the component's `key` after each attempt.
 */
export function BotCheck({ onChange }) {
  const widget = useRef(null);

  useEffect(() => {
    if (!SITE_KEY) return undefined;
    let id;
    let active = true;
    const setToken = (token) => onChange((current) => ({ ...current, turnstile_token: token }));
    loadTurnstile()
      .then((turnstile) => {
        if (!active) return;
        id = turnstile.render(widget.current, {
          sitekey: SITE_KEY,
          theme: 'dark',
          size: 'flexible',
          callback: setToken,
          'expired-callback': () => setToken(''),
        });
      })
      .catch(() => {}); // The server then asks the visitor to complete the check.
    return () => {
      active = false;
      if (id !== undefined) window.turnstile?.remove(id);
    };
  }, [onChange]);

  return (
    <>
      <div className="sr-only" aria-hidden="true">
        <label>
          Leave this field empty
          <input
            name="referral_code"
            tabIndex={-1}
            autoComplete="off"
            onChange={(event) => {
              const { value } = event.target;
              onChange((current) => ({ ...current, referral_code: value }));
            }}
          />
        </label>
      </div>
      {SITE_KEY && <div ref={widget} />}
    </>
  );
}
