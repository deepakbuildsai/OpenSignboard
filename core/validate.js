import { allFields } from './content-types.js';

const MAX_LENGTH = { text: 200, textarea: 1000, markdown: 60000 };
const MAX_ITEMS = 60;
const IMAGE_ID = /^[a-z0-9]{20}$/;

const cleanText = (value, max) => String(value ?? '').replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max + 1);

function cleanImage(value) {
  if (!value || !IMAGE_ID.test(value.id)) return null;
  const widths = (Array.isArray(value.widths) ? value.widths : []).map(Number).filter((w) => w > 0 && w < 5000);
  if (!widths.length) return null;
  return { id: value.id, width: Math.round(Number(value.width)) || widths.at(-1), height: Math.round(Number(value.height)) || 1, widths, alt: cleanText(value.alt, 200).slice(0, 200) };
}

function cleanField(field, value, fail) {
  switch (field.type) {
    case 'text': case 'textarea': case 'markdown': {
      const max = field.maxLength || MAX_LENGTH[field.type];
      const text = cleanText(value, max);
      if (text.length > max) fail(`must be ${max} characters or fewer.`);
      return text;
    }
    case 'number': {
      if (value === '' || value === null || value === undefined) return null;
      const number = Number(value);
      if (!Number.isFinite(number)) { fail('must be a number.'); return null; }
      if (number < (field.min ?? 0)) fail(`must be ${field.min ?? 0} or more.`);
      if (field.max !== undefined && number > field.max) fail(`must be ${field.max} or less.`);
      return number;
    }
    case 'boolean': return value === true;
    case 'select': {
      if (!value) return '';
      if (!field.options.includes(value)) fail('is not one of the choices.');
      return String(value);
    }
    case 'date': {
      if (!value) return '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) fail('must be a date.');
      return String(value);
    }
    case 'list': return (Array.isArray(value) ? value : []).map((v) => cleanText(v, 300).slice(0, 300)).filter(Boolean).slice(0, MAX_ITEMS);
    case 'items': return (Array.isArray(value) ? value : []).slice(0, MAX_ITEMS)
      .map((item) => Object.fromEntries(field.fields.map((sub) => [sub.name, cleanField(sub, item?.[sub.name], fail)])))
      .filter((item) => Object.values(item).some(Boolean));
    case 'image': return cleanImage(value);
    case 'images': return (Array.isArray(value) ? value : []).map(cleanImage).filter(Boolean).slice(0, MAX_ITEMS);
    case 'relation': return Number.isInteger(value) && value > 0 ? value : null;
    default: return null;
  }
}

/** Keeps only the fields a content type defines and reports problems in plain words. */
export function validateEntry(type, input) {
  const data = {};
  const errors = {};
  for (const field of allFields(type)) {
    const fail = (message) => { errors[field.name] ??= `${field.label} ${message}`; };
    data[field.name] = cleanField(field, input?.[field.name], fail);
    const value = data[field.name];
    const empty = value === '' || value === null || (Array.isArray(value) && !value.length);
    if (field.required && empty) fail('is required.');
  }
  return { data, errors };
}
