const User = require('../models/userModel');
const securityEvent = require('../utils/securityLog');

module.exports = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user || user.role !== 'admin') {
            securityEvent('admin_access_denied', req, { user_id: req.user.id });
            return res.status(403).json({ message: 'Admin access required' });
        }
        req.user = { ...req.user, ...user };
        // Audit trail: who changed what, without the content itself.
        if (req.method !== 'GET') {
            res.on('finish', () => securityEvent('admin_action', req, {
                user_id: user.id, method: req.method, path: req.originalUrl.split('?')[0], status: res.statusCode
            }));
        }
        return next();
    } catch (err) {
        return next(err);
    }
};
