import { describe, expect, it } from 'vitest';
import { toMediaHtml, toMediaUrl } from '../src/api/client';

const bundled = '/media/artworks/portraits/fragmented-gaze.webp';

describe('media URLs', () => {
  it('serves bundled images from the site, however the API spells them', () => {
    expect(toMediaUrl(bundled)).toBe(bundled);
    expect(toMediaUrl(`https://gallery-noir-backend.onrender.com/api${bundled}`)).toBe(bundled);
    expect(toMediaUrl(`http://localhost:5000${bundled}`)).toBe(bundled);
  });

  it('leaves images the site does not include untouched', () => {
    const remote = 'https://gallery-noir-backend.onrender.com/api/media/uploads/new-work.webp';
    expect(toMediaUrl(remote)).toBe(remote);
    expect(toMediaUrl('')).toBe('');
  });

  it('rewrites image sources inside journal HTML', () => {
    const html = `<p>x</p><img src="https://api.example.com/api${bundled}" alt="">`;
    expect(toMediaHtml(html)).toBe(`<p>x</p><img src="${bundled}" alt="">`);
  });
});
