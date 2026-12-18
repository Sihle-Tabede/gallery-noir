const { isIP } = require('node:net');

/**
 * The visitor's address. On Render every request arrives through Cloudflare, so
 * req.ip is a shared proxy. Cloudflare overwrites CF-Connecting-IP, so a visitor cannot
 * forge it there; anywhere else the header is untrusted and ignored.
 */
module.exports = (req) => {
    const forwarded = process.env.RENDER === 'true' ? req.get('cf-connecting-ip')?.trim() : '';
    return forwarded && isIP(forwarded) ? forwarded : req.ip;
};
