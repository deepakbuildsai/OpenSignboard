import nodemailer from 'nodemailer';
import { getBusiness } from './settings.js';

const { env } = process;
export const mailConfigured = () => Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD);

export async function sendToOwner({ subject, text, replyTo }) {
  const business = await getBusiness();
  const to = business.notifyEmail || business.email;
  if (!mailConfigured()) throw new Error('Email is not set up on the hosting yet (SMTP_HOST, SMTP_USER, SMTP_PASSWORD).');
  if (!to) throw new Error('Add an email address for enquiries in Settings.');
  const port = Number(env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  await transport.sendMail({
    from: { name: business.name, address: env.MAIL_FROM || env.SMTP_USER }, to,
    subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 150), text, replyTo: replyTo || undefined,
  });
  return to;
}
