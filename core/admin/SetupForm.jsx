'use client';

import { useEffect, useRef, useState } from 'react';
import { send } from './request.js';
import { PasswordInput } from './ui.jsx';

export default function SetupForm({ needsCode, minPassword, name }) {
  const [state, setState] = useState({ busy: false, fields: {} });
  const code = useRef(null);
  // The deploy command opens /setup#code=…, so the owner does not have to copy the code.
  useEffect(() => {
    const given = new URLSearchParams(window.location.hash.slice(1)).get('code');
    if (!given || !code.current) return;
    code.current.value = given;
    window.history.replaceState(null, '', window.location.pathname);
  }, []);
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setState({ busy: true, fields: {} });
    const result = await send('POST', 'setup', { ...data, samples: data.samples === 'on' });
    if (result.samplesFailed) window.alert('Your website is ready, but the example content could not be added. You can try again on the next page.');
    if (result.ok) window.location.assign('/admin');
    else setState({ busy: false, error: result.error, fields: result.fields });
  }
  const field = (key, label, { type, ...props }) => (
    <label className="field"><span>{label}</span>{type === 'password' ? <PasswordInput name={key} {...props} /> : <input name={key} type={type} {...props} />}{state.fields[key] && <em>{state.fields[key]}</em>}</label>
  );
  return (
    <form onSubmit={submit} className="stack">
      {needsCode && field('code', 'Setup code from your hosting settings', { required: true, autoComplete: 'off', ref: code })}
      {field('name', 'Business name', { required: true, maxLength: 80, placeholder: name })}
      {field('phone', 'Phone, also used for WhatsApp', { type: 'tel', placeholder: '+91 98765 43210' })}
      {field('email', 'Your email', { type: 'email', required: true, autoComplete: 'username' })}
      {field('password', `Password, at least ${minPassword} characters`, { type: 'password', required: true, minLength: minPassword, autoComplete: 'new-password' })}
      <label className="check"><input type="checkbox" name="samples" defaultChecked /> Start with example content that I can edit or remove</label>
      {state.error && <p className="notice bad" role="alert">{state.error}</p>}
      <button className="primary" disabled={state.busy}>{state.busy ? 'Setting up…' : 'Create my website'}</button>
    </form>
  );
}
