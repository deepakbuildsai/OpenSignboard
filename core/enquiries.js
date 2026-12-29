import config from '../site.config.js';
import { getDb } from './db.js';
import { sendToOwner } from './mail.js';
import { toCsv } from './text.js';

const clean = (value, max) => String(value ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max);

export function validateEnquiry(input) {
  const data = {
    name: clean(input.name, 120).replace(/\s+/g, ' '), phone: clean(input.phone, 40), email: clean(input.email, 254),
    message: clean(input.message, 3000), page: /^\/[^\s]*$/.test(input.page || '') ? clean(input.page, 255) : '',
    extra: Object.fromEntries(config.enquiry.fields.map((f) => [f.name, clean(input[f.name], 200)]).filter(([, v]) => v)),
  };
  const errors = {};
  if (data.name.length < 2) errors.name = 'Please enter your name.';
  if ((data.phone.match(/\d/g) || []).length < 7) errors.phone = 'Please enter a phone number we can call.';
  if (data.email && !/^[^\s@,<>"]+@[^\s@,<>"]+\.[^\s@,<>"]+$/.test(data.email)) errors.email = 'Please check the email address.';
  return { data, errors };
}

const fromRow = (row) => ({
  id: Number(row.id), name: row.name, phone: row.phone, email: row.email, message: row.message, page: row.page,
  extra: JSON.parse(row.extra), status: row.status, emailed: Boolean(row.emailed), createdAt: row.created_at,
});

export async function saveEnquiry(data) {
  const db = await getDb();
  const { insertId } = await db.run(
    "INSERT INTO enquiries (name, phone, email, message, extra, page, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'new', ?)",
    [data.name, data.phone, data.email, data.message, JSON.stringify(data.extra), data.page, new Date().toISOString()],
  );
  // The enquiry is already safe in the database, so a mail problem must not fail the visitor's request.
  const lines = [
    `Name: ${data.name}`, `Phone: ${data.phone}`, data.email && `Email: ${data.email}`,
    ...config.enquiry.fields.filter((f) => data.extra[f.name]).map((f) => `${f.label} ${data.extra[f.name]}`),
    data.page && `Page: ${data.page}`, '', data.message,
  ].filter((line) => line !== false && line !== '' || line === '');
  sendToOwner({ subject: `New enquiry from ${data.name}`, text: lines.join('\n'), replyTo: data.email })
    .then(() => db.run('UPDATE enquiries SET emailed = 1 WHERE id = ?', [insertId]))
    .catch((error) => console.error('[mail] Enquiry saved, but the alert was not sent:', error.message));
  return insertId;
}

export const listEnquiries = async () => (await (await getDb()).all('SELECT * FROM enquiries ORDER BY id DESC')).map(fromRow);
export const countNewEnquiries = async () => Number((await (await getDb()).all("SELECT COUNT(*) AS n FROM enquiries WHERE status = 'new'"))[0].n);
export const setEnquiryStatus = async (id, status) => (await getDb()).run('UPDATE enquiries SET status = ? WHERE id = ?', [status, id]);
export const deleteEnquiry = async (id) => (await getDb()).run('DELETE FROM enquiries WHERE id = ?', [id]);

export async function enquiriesCsv() {
  const extra = config.enquiry.fields;
  return toCsv([
    ['Date', 'Name', 'Phone', 'Email', ...extra.map((f) => f.short || f.label), 'Message', 'Page', 'Status'],
    ...(await listEnquiries()).map((e) => [e.createdAt, e.name, e.phone, e.email, ...extra.map((f) => e.extra[f.name]), e.message, e.page, e.status]),
  ]);
}
