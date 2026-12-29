// The kinds of content on this website. Each one gets its own admin screen, page addresses,
// sitemap entries and SEO checks. To add a kind: create a file like services.js and list it here.
import blog from './blog.js';
import faqs from './faqs.js';
import pages from './pages.js';
import services from './services.js';
import testimonials from './testimonials.js';

export default [pages, services, blog, testimonials, faqs];
