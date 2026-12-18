const crypto = require('node:crypto');
const env = require('../config/env');
const clientIp = require('./clientIp');

// Keyed pseudonyms let events from one source be correlated without logging personal data.
const pseudonym = (value) => crypto.createHmac('sha256', env.jwt.secret)
    .update('security-log:' + value).digest('hex').slice(0, 16);

/** One searchable JSON line per security event. Never pass passwords, codes or tokens. */
module.exports = (event, req, { email, ...details } = {}) => {
    console.warn(JSON.stringify({
        level: 'security',
        event,
        request_id: req.id,
        client: pseudonym(clientIp(req) || 'unknown'),
        ...(email ? { account: pseudonym(email) } : {}),
        ...details
    }));
};
