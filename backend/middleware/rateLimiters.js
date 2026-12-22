const { ipKeyGenerator, rateLimit } = require('express-rate-limit');
const clientIp = require('../utils/clientIp');
const securityEvent = require('../utils/securityLog');

const createLimiter = (name, limit, message) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(clientIp(req)),
    handler: (req, res) => {
        securityEvent('rate_limited', req, { limiter: name });
        res.status(429).json({ message, request_id: req.id });
    }
});

const apiLimiter = createLimiter('api', 500, 'Too many requests. Please try again later.');
const authLimiter = createLimiter('auth', 20, 'Too many authentication attempts. Please try again later.');
const submissionLimiter = createLimiter('submission', 10, 'Too many submissions. Please wait before trying again.');

// Each order request sends two emails and reserves stock, so it gets a tighter limit of its own.
const orderLimiter = createLimiter('order', 5, 'Too many order requests. Please wait a few minutes before trying again.');

module.exports = { apiLimiter, authLimiter, orderLimiter, submissionLimiter };
