const crypto = require('node:crypto');

/**
 * True when the password appears in known data breaches (haveibeenpwned.com).
 * Only the first 5 characters of its SHA-1 hash leave the server, which match hundreds of
 * unrelated passwords. If the service is unavailable the password is allowed: an outside
 * outage must not stop people from protecting their account.
 */
exports.isBreached = async (password) => {
    const hash = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
    try {
        const response = await fetch('https://api.pwnedpasswords.com/range/' + hash.slice(0, 5), {
            headers: { 'Add-Padding': 'true' },
            signal: AbortSignal.timeout(3000)
        });
        if (!response.ok) throw new Error('status ' + response.status);
        // Lines are SUFFIX:COUNT. Padding entries have a count of 0.
        return (await response.text()).split('\n').some((line) => {
            const [suffix, count] = line.trim().split(':');
            return suffix === hash.slice(5) && Number(count) > 0;
        });
    } catch (_error) {
        console.warn(JSON.stringify({ event: 'breached_password_check_unavailable' }));
        return false;
    }
};
