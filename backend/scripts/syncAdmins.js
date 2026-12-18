const db = require('../config/db');
const { adminEmails } = require('../utils/adminRoles');

// Runs before every start, so editing ADMIN_EMAILS grants and revokes access on the next deploy.
const syncAdmins = async (database = db) => {
    const admins = adminEmails();
    if (!admins) {
        console.log('ADMIN_EMAILS is not set; admin roles are unchanged');
        return 0;
    }
    const { rowCount } = await database.query(
        "UPDATE users SET role = CASE WHEN email = ANY($1::text[]) THEN 'admin' ELSE 'customer' END "
        + "WHERE email_verified_at IS NOT NULL AND (role = 'admin') <> (email = ANY($1::text[])) RETURNING id",
        [admins]
    );
    console.log('Admin roles synchronized: ' + (rowCount || 0) + ' account(s) changed');
    return rowCount;
};

if (require.main === module) {
    syncAdmins()
        .catch((error) => {
            console.error('Admin synchronization failed:', error.message);
            process.exitCode = 1;
        })
        .finally(() => db.end());
}

module.exports = { syncAdmins };
