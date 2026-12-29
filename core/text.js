import MarkdownIt from 'markdown-it';

export const slugify = (text) => String(text || '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '')
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '')
  .slice(0, 90).replace(/-+$/, '');

// html:false escapes raw HTML, and markdown-it rejects javascript: links.
const md = new MarkdownIt({ html: false, linkify: true, typographer: true });
// The page title is the only H1, so "# Heading" in the text becomes an H2.
md.core.ruler.push('no_h1', (state) => {
  for (const token of state.tokens) {
    if (token.type.startsWith('heading_') && token.tag === 'h1') token.tag = 'h2';
  }
});

export const markdownToHtml = (text) => md.render(String(text || ''));

export const plainText = (markdown) => markdownToHtml(markdown)
  .replace(/<[^>]+>/g, ' ').replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[e]))
  .replace(/\s+/g, ' ').trim();

export function excerpt(text, max = 155) {
  const plain = plainText(text);
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, '')}…`;
}

/** Safe to open in Excel: cells starting with = + - @ would otherwise run as formulas. */
export function toCsv(rows) {
  const cell = (value) => {
    let text = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;
}
