/* Journal entries are stored as HTML but written as plain text in the studio admin:
   a blank line starts a paragraph, plus "## heading", "- list item", **bold**, *italic*,
   [link](https://…) and ![picture description](/media/…). */

/** Offered when a picture is added. Left unedited, the picture is saved without a description. */
export const PICTURE_PROMPT = 'Describe the picture';

const escapeHtml = (value) =>
  value.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

const inlineHtml = (value) =>
  escapeHtml(value)
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|\/)[^\s)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(\S(?:.*?\S)?)\*/g, '<em>$1</em>');

const blockHtml = (block) => {
  const image = block.match(/^!\[([^\]]*)\]\((\S+)\)$/);
  if (image) {
    const alt = image[1] === PICTURE_PROMPT ? '' : image[1];
    return `<img src="${escapeHtml(image[2])}" alt="${escapeHtml(alt)}">`;
  }
  if (/^## \S/.test(block) && !block.includes('\n')) return `<h2>${inlineHtml(block.slice(3))}</h2>`;
  const lines = block.split('\n');
  if (lines.every((line) => line.startsWith('- '))) {
    return `<ul>${lines.map((line) => `<li>${inlineHtml(line.slice(2))}</li>`).join('')}</ul>`;
  }
  return `<p>${lines.map(inlineHtml).join('<br>')}</p>`;
};

export const textToHtml = (text) =>
  text
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map(blockHtml)
    .join('\n');

const imageText = (node) => `![${node.getAttribute('alt') || ''}](${node.getAttribute('src')})`;

const inlineText = (node) =>
  [...node.childNodes]
    .map((child) => {
      if (child.nodeType === Node.TEXT_NODE) return child.textContent.replace(/\s+/g, ' ');
      const text = inlineText(child);
      switch (child.nodeName) {
        case 'BR': return '\n';
        case 'IMG': return `\n\n${imageText(child)}\n\n`;
        case 'STRONG': case 'B': return `**${text}**`;
        case 'EM': case 'I': return `*${text}*`;
        case 'A': return `[${text}](${child.getAttribute('href')})`;
        default: return text;
      }
    })
    .join('');

export const htmlToText = (html) =>
  [...new DOMParser().parseFromString(html, 'text/html').body.childNodes]
    .map((node) => {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent;
      if (node.nodeName === 'IMG') return imageText(node);
      if (/^H\d$/.test(node.nodeName)) return `## ${inlineText(node).trim()}`;
      if (/^(UL|OL)$/.test(node.nodeName)) return [...node.children].map((item) => `- ${inlineText(item).trim()}`).join('\n');
      return inlineText(node);
    })
    .map((block) => block.trim())
    .filter(Boolean)
    .join('\n\n');
