const { AppError } = require('../utils/errors');
const { verificationEmail } = require('./verificationEmail');

exports.ACCOUNTS_OPENING_SOON = 'Collector accounts are opening soon. Contact the studio to collect a work in the meantime.';

exports.sendCode = async (email, code, purpose) => {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
        throw new AppError(503, 'Email verification is unavailable. Please contact the studio.');
    }

    try {
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            signal: AbortSignal.timeout(10000),
            headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: process.env.EMAIL_FROM, to: [email],
                subject: 'Your Gallery Noir verification code',
                ...verificationEmail(code, purpose)
            })
        });
        if (!response.ok) {
            // Only a status is logged, never the provider body, address, key or code.
            console.error(JSON.stringify({ event: 'otp_email_rejected', provider_status: response.status }));
            // 403: the provider only accepts this recipient once a sending domain is
            // verified (e.g. Resend's test sender). Visitors get a calm, actionable notice.
            if (response.status === 403) {
                throw new AppError(503, exports.ACCOUNTS_OPENING_SOON, { reason: 'accounts_opening_soon' });
            }
            const message = [400, 401, 422].includes(response.status)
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
