import config from '../site.config.js';
import { cached, clearCache } from './cache.js';
import { getDb } from './db.js';

/** Business details the owner edits in the admin. Defaults come from site.config.js. */
export const SETTINGS = [
  { group: 'Business', about: 'Your name and how customers reach you. Shown on every page.', fields: [
    { name: 'name', label: 'Business name', required: true, maxLength: 80 },
    { name: 'description', label: 'What you do, in one sentence', maxLength: 200, help: 'Shown in Google and when your site is shared.' },
    { name: 'phone', label: 'Phone', maxLength: 30, help: 'With country code, for example +91 98765 43210.' },
    { name: 'whatsapp', label: 'WhatsApp number', maxLength: 30, help: 'With country code. Leave empty to hide the WhatsApp buttons.' },
    { name: 'email', label: 'Public email', kind: 'email', maxLength: 120 },
  ] },
  { group: 'Address and hours', about: 'Helps people find you, and helps Google show you in local searches.', fields: [
    { name: 'street', label: 'Street address', maxLength: 160 },
    { name: 'city', label: 'City', maxLength: 80 },
    { name: 'region', label: 'State', maxLength: 80 },
    { name: 'postalCode', label: 'PIN or postal code', maxLength: 20 },
    { name: 'hours', label: 'Opening hours', maxLength: 120, help: 'For example: Monday to Saturday, 10 am to 7 pm.' },
  ] },
  { group: 'Social links', about: 'Tells Google which profiles are yours. Leave empty what you do not use.', fields: [
    { name: 'instagram', label: 'Instagram link', kind: 'url', maxLength: 200 },
    { name: 'facebook', label: 'Facebook link', kind: 'url', maxLength: 200 },
    { name: 'youtube', label: 'YouTube link', kind: 'url', maxLength: 200 },
    { name: 'googleBusiness', label: 'Google Business Profile link', kind: 'url', maxLength: 300 },
  ] },
  { group: 'Enquiries and Google', about: 'Where new messages go, and the free Google tools.', fields: [
    { name: 'notifyEmail', label: 'Send new enquiries to', kind: 'email', maxLength: 120, help: 'Leave empty to use the public email.' },
    { name: 'searchConsole', label: 'Google Search Console code', maxLength: 120, help: 'Choose the "HTML tag" method and paste the tag or its content value.' },
    { name: 'analyticsId', label: 'Google Analytics ID', maxLength: 20, help: 'Looks like G-XXXXXXX. Visitors are asked before it loads.' },
  ] },
];
const fields = SETTINGS.flatMap((group) => group.fields);

export const readSettings = () => cached('settings', async () => {
  const rows = await (await getDb()).all('SELECT name, value FROM settings');
  return Object.fromEntries(rows.map((row) => [row.name, JSON.parse(row.value)]));
});

export async function writeSetting(name, value) {
  await (await getDb()).run('REPLACE INTO settings (name, value) VALUES (?, ?)', [name, JSON.stringify(value)]);
  clearCache();
}

export async function getBusiness() {
  const saved = await readSettings();
  return Object.fromEntries(fields.map(({ name }) => [name, saved[name] ?? config.business[name] ?? '']));
}

export function validateSettings(input) {
  const values = {};
  const errors = {};
  for (const field of fields) {
    if (input[field.name] === undefined) continue;
    let value = String(input[field.name] ?? '').trim();
    if (field.name === 'searchConsole') value = value.match(/content="([^"]+)"/)?.[1] || value;
    if (field.required && !value) errors[field.name] = `${field.label} is required.`;
    if (value.length > field.maxLength) errors[field.name] = `${field.label} is too long.`;
    if (value && field.kind === 'email' && !/^[^\s@,<>"]+@[^\s@,<>"]+\.[^\s@,<>"]+$/.test(value)) errors[field.name] = 'Enter a full email address.';
    if (value && field.kind === 'url' && !/^https:\/\/[^\s"<>]+$/.test(value)) errors[field.name] = 'Enter a full link starting with https://';
    if (value && ['phone', 'whatsapp'].includes(field.name) && !/^\+[\d\s()-]{7,}$/.test(value)) errors[field.name] = 'Start with the country code, for example +91 98765 43210.';
    if (value && field.name === 'analyticsId' && !/^G-[A-Z0-9]+$/.test(value)) errors[field.name] = 'The ID starts with G-.';
    values[field.name] = value;
  }
  return { values, errors };
}

/** A live site without its real address yet, for example on Hostinger's temporary domain. It is hidden from Google. */
export const onTestAddress = () => process.env.NODE_ENV === 'production'
  && (!process.env.SITE_URL || /\.hostingersite\.com\/?$/i.test(process.env.SITE_URL));
