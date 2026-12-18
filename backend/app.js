const crypto = require('crypto');
const compression = require('compression');
const cors = require('cors');
const express = require('express');
const helmet = require('helmet');

const env = require('./config/env');
const apiRoutes = require('./routes');
const { apiLimiter } = require('./middleware/rateLimiters');
const securityEvent = require('./utils/securityLog');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
    const suppliedId = req.get('x-request-id');
    req.id = /^[\w-]{1,64}$/.test(suppliedId || '') ? suppliedId : crypto.randomUUID();
    res.setHeader('x-request-id', req.id);
    next();
});

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(compression());
app.use((req, res, next) => cors({
    origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
            return callback(null, true);
        }
        securityEvent('cors_denied', req);
        const error = new Error('Origin is not allowed by CORS');
        error.statusCode = 403;
        return callback(error);
    },
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'X-Request-ID'],
    maxAge: 86400
})(req, res, next));
// Limit before parsing, so rejected requests cost as little as possible.
app.use('/api', apiLimiter);
app.use(express.json({ limit: '100kb' }));
// Controllers expect an object: a missing or non-object body becomes {} and fails validation.
app.use((req, _res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) req.body = {};
    next();
});

app.get('/', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'gallery-noir-api',
        health: '/api/health',
        readiness: '/api/health/ready'
    });
});

app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
