'use client';

import { useState } from 'react';
import config from '../../site.config.js';

/** Saves to Admin > Enquiries and emails the owner. Also works when JavaScript is off. */
export default function EnquiryForm({ page, message = '', button = 'Send enquiry' }) {
  const [state, setState] = useState({ status: 'idle', fields: {} });

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ status: 'sending', fields: {} });
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (response.ok) { window.location.assign('/thank-you'); return; }
      const result = await response.json();
      setState({ status: 'error', message: result.error, fields: result.fields || {} });
      const first = Object.keys(result.fields || {})[0];
      if (first) form.elements[first]?.focus();
    } catch {
      setState({ status: 'error', message: 'Your message was not sent. Check your internet connection and try again.', fields: {} });
    }
  }

  const field = (name, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input name={name} aria-invalid={state.fields[name] ? true : undefined} aria-describedby={state.fields[name] ? `${name}-error` : undefined} {...props} />
      {state.fields[name] && <em id={`${name}-error`}>{state.fields[name]}</em>}
    </label>
  );

  return (
    <form className="enquiry-form" action="/api/enquiries" method="post" onSubmit={submit}>
      <input type="hidden" name="page" value={page} />
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {field('name', 'Your name', { required: true, minLength: 2, maxLength: 120, autoComplete: 'name' })}
      {field('phone', 'Phone or WhatsApp', { required: true, type: 'tel', maxLength: 40, autoComplete: 'tel' })}
      {field('email', 'Email (optional)', { type: 'email', maxLength: 254, autoComplete: 'email' })}
      {config.enquiry.fields.map((extra) => <div key={extra.name}>{field(extra.name, extra.label, { maxLength: 200, placeholder: extra.placeholder })}</div>)}
      <label className="field wide">
        <span>{config.enquiry.messageLabel}</span>
        <textarea name="message" rows={4} maxLength={3000} defaultValue={message} />
      </label>
      <p className="form-error" role="alert">{state.status === 'error' ? state.message : ''}</p>
      <button className="button" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : button}</button>
    </form>
  );
}
