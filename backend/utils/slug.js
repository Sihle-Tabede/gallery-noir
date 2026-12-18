// Never empty and never only digits: an address such as /artworks/1994 would be read as an ID.
const toSlug = (value) => {
    const slug = String(value)
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 150) // leaves room for a -2 suffix
        .replace(/^-|-$/g, '');
    if (!slug) return 'untitled';
    return /^\d+$/.test(slug) ? 'no-' + slug : slug;
};

module.exports = toSlug;
