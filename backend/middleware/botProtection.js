const securityEvent = require('../utils/securityLog');

const blocked = (req, res, status, reason, message) => {
    securityEvent('bot_blocked', req, { reason });
    return res.status(status).json({ message, request_id: req.id });
};

const passesTurnstile = async (token) => {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY.trim(), response: token }),
        signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('status ' + response.status);
    return (await response.json()).success === true;
};

/**
 * Guards the public forms.
 * 1. Honeypot: `referral_code` is invisible to people, so a value means a script filled it in.
 * 2. Cloudflare Turnstile, when TURNSTILE_SECRET_KEY is set. Set the site's
 *    VITE_TURNSTILE_SITE_KEY first, otherwise every real message is refused.
 */
module.exports = async (req, res, next) => {
    if (req.body.referral_code) {
        return blocked(req, res, 400, 'honeypot', 'Your message could not be sent. Please email the studio directly.');
    }
    if (!process.env.TURNSTILE_SECRET_KEY?.trim()) return next();

    const token = req.body.turnstile_token;
    if (typeof token !== 'string' || !token || token.length > 2048) {
        return blocked(req, res, 400, 'turnstile_missing', 'Please complete the security check and try again.');
    }
    let passed;
    try {
        passed = await passesTurnstile(token);
    } catch (_error) {
        // Fail closed: an attacker must not gain from an outage. The visitor can retry or email.
        return blocked(req, res, 503, 'turnstile_unavailable', 'The security check is unavailable. Please try again or email the studio directly.');
    }
    return passed
        ? next()
        : blocked(req, res, 400, 'turnstile_failed', 'The security check expired or failed. Please try again.');
};
