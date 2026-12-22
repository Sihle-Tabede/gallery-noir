const { AppError } = require('../utils/errors');
const { verificationEmail } = require('./verificationEmail');
const { studioNotificationEmail } = require('./studioNotificationEmail');
const { securityAlertEmail } = require('./securityAlertEmail');
const { orderConfirmationEmail, orderNotificationEmail, orderStatusEmail } = require('./orderEmail');
const env = require('../config/env');

exports.ACCOUNTS_OPENING_SOON = 'Collector accounts are opening soon. Contact the studio to collect a work in the meantime.';

/*
 * Two providers, chosen by which key is set (Brevo wins when both are):
 * - Brevo (BREVO_API_KEY): sends from one verified address, e.g. the studio's Gmail, with no
 *   domain of its own, to any recipient.
 * - Resend (RESEND_API_KEY): needs a verified domain; its test sender only reaches the account owner.
 * EMAIL_FROM is the sender either way: "Gallery Noir <address>" or a bare address.
 */
const provider = () => {
    if (process.env.BREVO_API_KEY?.trim()) return 'brevo';
    if (process.env.RESEND_API_KEY?.trim()) return 'resend';
    return null;
};

const isConfigured = () => Boolean(provider() && process.env.EMAIL_FROM?.trim());

/** "Gallery Noir <studio@example.com>" → { name, email }; a bare address has no name. */
const parseSender = (value) => {
    const text = String(value || '').trim();
    const match = text.match(/^(.*?)\s*<([^<>\s]+)>$/);
    return match ? { name: match[1].replace(/^"|"$/g, '').trim() || undefined, email: match[2] } : { email: text };
};

// One POST to the provider. Returns the HTTP response; network errors and timeouts throw.
// `message` uses Resend's field names ({ to, reply_to, subject, text, html }).
const post = (message) => {
    if (provider() === 'brevo') {
        const { to, reply_to: replyTo, subject, text, html } = message;
        return fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            signal: AbortSignal.timeout(10000),
            headers: { 'api-key': process.env.BREVO_API_KEY.trim(), 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                sender: parseSender(process.env.EMAIL_FROM),
                to: to.map((email) => ({ email })),
                ...(replyTo ? { replyTo: { email: replyTo } } : {}),
                subject,
                textContent: text,
                htmlContent: html
            })
        });
    }
    return fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, ...message })
    });
};

exports.sendCode = async (email, code, purpose) => {
    if (!isConfigured()) {
        throw new AppError(503, 'Email verification is unavailable. Please contact the studio.');
    }

    try {
        const response = await deliver({
            to: [email],
            subject: 'Your Gallery Noir verification code',
            ...verificationEmail(code, purpose)
        }, 'code_' + purpose);
        if (!response.ok) {
            // Only a status is logged, never the provider body, address, key or code.
            console.error(JSON.stringify({ event: 'otp_email_rejected', provider_status: response.status }));
            // 403: the provider only accepts this recipient once a sending domain is
            // verified (e.g. Resend's test sender). Visitors get a calm, actionable notice.
            if (response.status === 403 && provider() === 'resend') {
                throw new AppError(503, exports.ACCOUNTS_OPENING_SOON, { reason: 'accounts_opening_soon' });
            }
            const message = [400, 401, 403, 422].includes(response.status)
                ? 'Email delivery was rejected. The studio must check its sending API key and verified sender.'
                : 'The email service is temporarily unavailable or has reached a sending limit. Please try again later.';
            throw new AppError(503, message);
        }
    } catch (error) {
        if (error instanceof AppError) throw error;
        // Never log provider responses, credentials, addresses or codes.
        throw new AppError(503, 'We could not send your code. Please try again later.');
    }
};

/** Tells an account owner that their password or email changed. Never throws. */
exports.sendSecurityAlert = async (email, kind) => {
    if (!isConfigured()) return false;
    try {
        const response = await deliver({ to: [email], ...securityAlertEmail(kind, env.corsOrigins[0]) }, 'security_alert');
        if (!response.ok) console.error(JSON.stringify({ event: 'security_alert_rejected', kind, provider_status: response.status }));
        return response.ok;
    } catch (_error) {
        console.error(JSON.stringify({ event: 'security_alert_failed', kind }));
        return false;
    }
};

// Form spam must not use up the email quota that sign-in codes depend on.
const DAILY_NOTIFICATION_LIMIT = 50;
let notifications = { day: '', sent: 0 };
const withinDailyLimit = () => {
    const day = new Date().toISOString().slice(0, 10);
    if (notifications.day !== day) notifications = { day, sent: 0 };
    notifications.sent += 1;
    return notifications.sent <= DAILY_NOTIFICATION_LIMIT;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Emails a new contact message or collector inquiry to STUDIO_EMAIL, with the visitor as
 * Reply-To. Never throws: the submission is already saved, so a delivery problem must not
 * turn the visitor's request into an error. Returns true when the provider accepted it.
 */
exports.notifyStudio = (submission) => sendToStudio(submission.kind, submission.email, () => studioNotificationEmail(submission));

/**
 * Emails a new order request to STUDIO_EMAIL with a picture of every piece ordered,
 * and the customer as Reply-To. Never throws, for the same reason as notifyStudio.
 */
exports.notifyStudioOfOrder = (order, customer, urls) =>
    sendToStudio('order', customer.email, () => orderNotificationEmail(order, customer, urls));

/**
 * Sends the customer a branded confirmation of their order request, with replies going to
 * STUDIO_EMAIL. Never throws: the order is already placed. Returns true when accepted.
 */
exports.sendOrderConfirmation = (order, customer, urls) =>
    sendToCustomer('order_confirmation', customer, () => orderConfirmationEmail(order, customer, urls));

/** The customer's update when the studio moves an order on, with the tracker. Never throws. */
exports.sendOrderStatusUpdate = (order, customer, urls) =>
    sendToCustomer('order_status', customer, () => orderStatusEmail(order, customer, urls));

/** An order email to its customer, replies going to STUDIO_EMAIL. Returns true when accepted. */
const sendToCustomer = async (kind, customer, render) => {
    if (!isConfigured() || !EMAIL_PATTERN.test(customer.email || '')) {
        console.warn(JSON.stringify({ event: kind + '_skipped', reason: 'not_configured' }));
        return false;
    }
    if (!withinDailyLimit()) {
        console.warn(JSON.stringify({ event: kind + '_skipped', reason: 'daily_limit' }));
        return false;
    }

    const studioEmail = process.env.STUDIO_EMAIL?.trim();
    try {
        const response = await deliver({
            to: [customer.email],
            ...(studioEmail && EMAIL_PATTERN.test(studioEmail) ? { reply_to: studioEmail } : {}),
            ...render()
        }, kind);
        if (!response.ok) {
            console.error(JSON.stringify({ event: kind + '_rejected', provider_status: response.status }));
            return false;
        }
        return true;
    } catch (_error) {
        console.error(JSON.stringify({ event: kind + '_failed' }));
        return false;
    }
};

/**
 * Sends through the configured provider and logs each accepted email with the provider and
 * its message id, so the provider's own logs can be matched. Never logs addresses or codes.
 */
const deliver = async (message, kind) => {
    const sender = parseSender(process.env.EMAIL_FROM).email || '';
    if (provider() === 'brevo' && /@resend\.dev$/i.test(sender)) {
        // Brevo only sends from addresses verified with it; Resend's test sender never is.
        console.warn(JSON.stringify({ event: 'email_sender_mismatch', provider: 'brevo', hint: 'Set EMAIL_FROM to the sender verified in Brevo' }));
    }
    const response = await post(message);
    if (response.ok) {
        let messageId = null;
        try {
            const body = await response.clone().json();
            messageId = body.messageId || body.id || null;
        } catch (_error) {
            // A missing or unreadable body does not change the outcome.
        }
        console.log(JSON.stringify({ event: 'email_accepted', kind, provider: provider(), message_id: messageId }));
    }
    return response;
};

async function sendToStudio(kind, replyTo, render) {
    const studioEmail = process.env.STUDIO_EMAIL?.trim();
    if (!studioEmail || !EMAIL_PATTERN.test(studioEmail) || !isConfigured()) {
        console.warn(JSON.stringify({ event: 'studio_notification_skipped', kind, reason: 'not_configured' }));
        return false;
    }
    if (!withinDailyLimit()) {
        console.warn(JSON.stringify({ event: 'studio_notification_skipped', kind, reason: 'daily_limit' }));
        return false;
    }

    try {
        const response = await deliver({ to: [studioEmail], reply_to: replyTo, ...render() }, 'studio_' + kind);
        if (!response.ok) {
            console.error(JSON.stringify({ event: 'studio_notification_rejected', kind, provider_status: response.status }));
            return false;
        }
        return true;
    } catch (_error) {
        console.error(JSON.stringify({ event: 'studio_notification_failed', kind }));
        return false;
    }
}

