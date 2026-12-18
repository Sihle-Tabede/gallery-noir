import { describe, expect, it } from 'vitest';
import { journalPosts } from '../src/data/journal';
import { htmlToText, textToHtml } from '../src/lib/journalText';

describe('journal text', () => {
  it('opens and saves every bundled entry without losing anything', () => {
    for (const { content } of journalPosts) {
      const text = htmlToText(content);
      const saved = new DOMParser().parseFromString(textToHtml(text), 'text/html').body;
      const original = new DOMParser().parseFromString(content, 'text/html').body;
      const words = (body) => body.textContent.replace(/\s+/g, ' ').trim();
      expect(words(saved)).toBe(words(original));
      expect(saved.querySelectorAll('p').length).toBe(original.querySelectorAll('p').length);
      expect([...saved.images ?? saved.querySelectorAll('img')].map((image) => image.getAttribute('src')))
        .toEqual([...original.querySelectorAll('img')].map((image) => image.getAttribute('src')));
      expect(htmlToText(textToHtml(text))).toBe(text);
    }
  });

  it('keeps formatting through a round trip', () => {
    const text = '## Colour\n\nFirst **bold** and *soft* words.\nA new line with [a link](https://example.com/a?b=1&c=2).\n\n- one\n- two\n\n![A “blue” wall](/media/uploads/a.webp)';
    const html = textToHtml(text);
    expect(html).toContain('<h2>Colour</h2>');
    expect(html).toContain('<ul><li>one</li><li>two</li></ul>');
    expect(html).toContain('<img src="/media/uploads/a.webp" alt="A “blue” wall">');
    expect(htmlToText(html)).toBe(text);
    expect(textToHtml('![Describe the picture](/a.webp)')).toBe('<img src="/a.webp" alt="">');
  });

  it('never turns typed text into markup or unsafe links', () => {
    expect(textToHtml('<script>alert(1)</script> & 2 < 3')).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp; 2 &lt; 3</p>');
    expect(textToHtml('[x](javascript:alert(1))')).not.toContain('<a');
    expect(textToHtml('![x](a"onerror="alert(1))')).not.toMatch(/"onerror="/);
  });
});
