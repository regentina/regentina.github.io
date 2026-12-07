import { marked } from 'marked';

marked.setOptions({
  gfm: true,
  breaks: true,
});

/**
 * Generates a clean URL slug from an article title.
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Estimates reading time in minutes (~200 words/min).
 */
export function estimateReadingTime(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`>\[\]()!-]/g, ' ')
    .trim();
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Sanitizes rendered HTML to prevent XSS from untrusted markup in Markdown.
 */
function sanitizeHtml(html: string): string {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return html;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Remove executable/dangerous elements
  const blockedTags = ['script', 'style', 'iframe', 'object', 'embed', 'form'];
  blockedTags.forEach((tag) => {
    doc.querySelectorAll(tag).forEach((el) => el.remove());
  });

  // Strip inline event handlers and unsafe protocols
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
      }
      if (
        (name === 'href' || name === 'src') &&
        (val.startsWith('javascript:') || val.startsWith('data:text/html'))
      ) {
        el.removeAttribute(attr.name);
      }
    }

    if (el.tagName.toLowerCase() === 'a') {
      el.setAttribute('rel', 'noopener noreferrer');
      const href = el.getAttribute('href') || '';
      if (href.startsWith('http://') || href.startsWith('https://')) {
        el.setAttribute('target', '_blank');
      }
    }
  });

  return doc.body.innerHTML;
}

/**
 * Converts Markdown content into sanitized HTML for editorial rendering.
 */
export function renderMarkdownToHtml(markdown: string): string {
  const raw = marked.parse(markdown || '', { async: false }) as string;
  return sanitizeHtml(raw);
}
