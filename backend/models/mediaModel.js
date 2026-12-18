const db = require('../config/db');

const Media = {
    findByPath: async (assetPath) => {
        const result = await db.query(
            'SELECT path, mime_type, content, sha256, size_bytes, updated_at '
            + 'FROM media_assets WHERE path = $1 LIMIT 1',
            [assetPath]
        );
        return result.rows[0];
    },

    create: async ({ path, mime, content, sha256 }) => {
        await db.query(
            'INSERT INTO media_assets (path, mime_type, content, sha256, size_bytes) VALUES ($1, $2, $3, $4, $5)',
            [path, mime, content, sha256, content.length]
        );
    },

    // Removes a studio upload once nothing shows it. Images shipped with the site always stay.
    deleteUnusedUpload: async (assetPath) => {
        await db.query(
            "DELETE FROM media_assets WHERE path = $1 AND path LIKE '/media/uploads/%' "
            + 'AND NOT EXISTS (SELECT 1 FROM artworks WHERE image_url = $1) '
            + 'AND NOT EXISTS (SELECT 1 FROM products WHERE image_url = $1) '
            + 'AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE image_url = $1 OR position($1 in content) > 0)',
            [assetPath]
        );
    }
};

module.exports = Media;
