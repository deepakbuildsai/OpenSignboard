import { getType } from '../content-types.js';
import { hasIcon } from './Icon.jsx';

const shared = { pages: 'page', blog: 'pen', testimonials: 'quote', faqs: 'help' };
/** The icon of a kind of content: `icon` in its file in content/, or one that fits every kind. */
export function typeIcon(name) {
  const icon = getType(name)?.icon || shared[name];
  return hasIcon(icon) ? icon : 'stack';
}
