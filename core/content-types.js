import types from '../content/index.js';

export const FIELD_TYPES = ['text', 'textarea', 'markdown', 'number', 'boolean', 'select', 'date', 'list', 'items', 'image', 'images', 'relation'];
/** How the list of a type looks on the website, see site/items.jsx. */
export const LOOKS = ['cards', 'people', 'boards', 'prices'];
export const RESERVED = ['id', 'type', 'slug', 'status', 'sample', 'url', 'createdAt', 'updatedAt', 'publishedAt', 'seoTitle', 'seoDescription'];
// Folders already used by the app, so a content type cannot take their address.
export const TAKEN_PATHS = ['/admin', '/api', '/media', '/setup', '/about', '/contact', '/faq', '/privacy', '/thank-you'];

/** Stops the site with a clear message when a file in content/ has a mistake. */
export function checkContentTypes(list) {
  const names = new Set(list.map((t) => t.name));
  const seen = new Set();
  for (const type of list) {
    const fail = (message) => { throw new Error(`content/${type.name || '?'}: ${message}`); };
    if (!/^[a-z][a-z0-9-]*$/.test(type.name || '')) fail('"name" must use lowercase letters, numbers and dashes.');
    if (seen.has(type.name)) fail('this name is used twice.');
    seen.add(type.name);
    if (!type.singular || !type.plural) fail('"singular" and "plural" labels are required.');
    if (type.path && type.path !== '/' && !/^\/[a-z][a-z0-9-]*$/.test(type.path)) fail('"path" must look like /services, or be / for pages directly under the domain.');
    if (type.path && list.some((other) => other !== type && other.path === type.path)) fail(`the path ${type.path} is used by two content types.`);
    if (TAKEN_PATHS.includes(type.path)) fail(`the path ${type.path} is already used by the app.`);
    if (!type.fields?.[0] || type.fields[0].type !== 'text') fail('the first field is the title, so it must be a text field.');
    const fieldNames = new Set();
    for (const field of type.fields) {
      if (!FIELD_TYPES.includes(field.type)) fail(`field "${field.name}" has unknown type "${field.type}". Use one of: ${FIELD_TYPES.join(', ')}.`);
      if (!/^[a-z][A-Za-z0-9]*$/.test(field.name || '')) fail(`field name "${field.name}" must be camelCase.`);
      if (RESERVED.includes(field.name)) fail(`field name "${field.name}" is reserved.`);
      if (fieldNames.has(field.name)) fail(`field "${field.name}" is used twice.`);
      fieldNames.add(field.name);
      if (!field.label) fail(`field "${field.name}" needs a label.`);
      if (field.type === 'relation' && !names.has(field.to)) fail(`field "${field.name}" points to "${field.to}", which does not exist.`);
      if (field.type === 'select' && !field.options?.length) fail(`field "${field.name}" needs options.`);
      if (field.type === 'items' && !field.fields?.length) fail(`field "${field.name}" needs its own fields.`);
    }
    if (type.single && (!type.path || type.path === '/')) fail('"single" needs a "path" for the page that lists the items, such as /menu.');
    if (type.show?.look && !LOOKS.includes(type.show.look)) fail(`show.look "${type.show.look}" is unknown. Use one of: ${LOOKS.join(', ')}.`);
    for (const name of [...(type.show?.card || []), ...(type.show?.facts || []), ...(type.show?.tags || []), type.show?.groupBy].filter(Boolean)) {
      if (!fieldNames.has(name)) fail(`"show" names the field "${name}", which does not exist.`);
    }
  }
  return list;
}

const SEO_FIELDS = [
  { name: 'seoTitle', label: 'Title in Google', type: 'text', maxLength: 70, help: 'Leave empty to use the title. Up to about 60 characters is shown.' },
  { name: 'seoDescription', label: 'Description in Google', type: 'textarea', maxLength: 200, help: 'Leave empty to use the summary. Aim for 70 to 155 characters.' },
];

export const contentTypes = checkContentTypes(types).map((type) => ({ ...type, titleField: type.fields[0].name }));
export const getType = (name) => contentTypes.find((type) => type.name === name);
/** True when every entry has its own page. With `single: true` all entries are shown on the list page only, like the dishes of a menu. */
export const hasPages = (type) => Boolean(type.path && !type.single);
/** The address of an entry. Types with path "/" have pages directly under the domain, such as /group-trips. */
export const entryPath = (type, slug) => (hasPages(type) ? `${type.path === '/' ? '' : type.path}/${slug}` : null);
/** Types that have a list page, such as /services. */
export const listTypes = contentTypes.filter((type) => type.path && type.path !== '/');
export const allFields = (type) => (hasPages(type) ? [...type.fields, ...SEO_FIELDS] : type.fields);
export const seoFieldNames = SEO_FIELDS.map((field) => field.name);
