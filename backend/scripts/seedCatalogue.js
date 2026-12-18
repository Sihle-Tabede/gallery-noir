const path = require('node:path');
const { pathToFileURL } = require('node:url');
const db = require('../config/db');

// The site's bundled catalogue is the starting point for the one the studio manages.
const source = path.join(__dirname, '..', '..', 'frontend', 'src', 'data', 'catalogue.js');

const toAmount = (price) => {
    const amount = Number(String(price ?? '').replace(/[^\d.]/g, ''));
    return amount > 0 ? amount : null; // e.g. "Private collection"
};

/** Copies the bundled catalogue once. Later edits and deletions by the studio are never undone. */
const seedCatalogue = async ({ database = db, catalogue } = {}) => {
    const { artworks, products } = catalogue || await import(pathToFileURL(source).href);

    const seeded = await database.withTransaction(async (client) => {
        const first = await client.query(
            "INSERT INTO seed_history (name) VALUES ('catalogue') ON CONFLICT DO NOTHING RETURNING name"
        );
        if (first.rows.length === 0) return false;

        for (const [index, work] of artworks.entries()) {
            await client.query(
                'INSERT INTO artworks (slug, title, description, medium, category, year, dimensions, price, status, image_url, featured, display_order) '
                + 'VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) ON CONFLICT (slug) DO NOTHING',
                [work.slug, work.title, work.description, work.medium, work.category, Number(work.year),
                    work.dimensions, toAmount(work.price), work.status, work.image, Boolean(work.featured), index + 1]
            );
        }
        for (const [index, product] of products.entries()) {
            await client.query(
                'INSERT INTO products (slug, name, description, price, stock, image_url, category, colors, sizes, featured, display_order) '
                + 'VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (slug) DO NOTHING',
                [product.slug, product.name, product.description, toAmount(product.price) ?? 0, product.stock ?? 1, product.image,
                    product.type, JSON.stringify(product.colors || []), JSON.stringify(product.sizes || []),
                    Boolean(product.featured), index + 1]
            );
        }
        return true;
    });
    console.log(seeded
        ? 'Catalogue imported: ' + artworks.length + ' artworks, ' + products.length + ' editions'
        : 'Catalogue was imported before; the studio\'s changes are kept');
    return seeded;
};

if (require.main === module) {
    seedCatalogue()
        .catch((error) => {
            console.error('Catalogue import failed:', error.message);
            process.exitCode = 1;
        })
        .finally(() => db.end());
}

module.exports = { seedCatalogue };
