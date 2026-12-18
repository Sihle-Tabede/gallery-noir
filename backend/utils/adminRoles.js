/**
 * ADMIN_EMAILS (comma separated, set on the server) decides who runs the studio. No API route
 * can grant the role, so a bug or a stolen admin session cannot create another admin.
 * Returns null when it is unset: roles then stay as they are in the database.
 */
const adminEmails = () => {
    const list = (process.env.ADMIN_EMAILS || '').split(',').map((entry) => entry.trim().toLowerCase()).filter(Boolean);
    return list.length ? list : null;
};

/** The role a user must have, given the address they have proven they own. */
const roleFor = (user) => {
    const admins = adminEmails();
    if (!admins) return user.role;
    return admins.includes(user.email) ? 'admin' : 'customer';
};

module.exports = { adminEmails, roleFor };
