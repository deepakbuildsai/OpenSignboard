'use client';

import { useState } from 'react';
import { send } from './request.js';
import { PasswordInput } from './ui.jsx';

export default function LoginForm() {
  const [state, setState] = useState({ busy: false });
  async function submit(event) {
    event.preventDefault();
    setState((old) => ({ ...old, busy: true }));
    const result = await send('POST', 'login', Object.fromEntries(new FormData(event.currentTarget)));
    if (result.ok) window.location.reload();
    else setState((old) => ({ busy: false, needsCode: old.needsCode || result.needsCode, error: result.needsCode && !old.needsCode ? null : result.error }));
  }
  return (
    <form onSubmit={submit} className="stack">
      <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="username" /></label>
      <label className="field"><span>Password</span><PasswordInput name="password" required autoComplete="current-password" /></label>
      {state.needsCode && (
        <label className="field"><span>Code from your authenticator app</span>
          <input name="code" required autoFocus autoComplete="one-time-code" maxLength={14} />
          <small>Lost your phone? Use one of your recovery codes.</small>
        </label>
      )}
      {state.error && <p className="notice bad" role="alert">{state.error}</p>}
      <button className="primary" disabled={state.busy}>{state.busy ? 'Signing in…' : 'Sign in'}</button>
      <p className="center"><a href="/admin/forgot">Forgot your password?</a></p>
    </form>
  );
}

export function ResetForm({ minPassword }) {
  const [state, setState] = useState({ busy: false, fields: {} });
  async function submit(event) {
    event.preventDefault();
    setState({ busy: true, fields: {} });
    const result = await send('POST', 'reset-login', Object.fromEntries(new FormData(event.currentTarget)));
    if (result.ok) window.location.assign('/admin');
    else setState({ busy: false, error: result.error, fields: result.fields });
  }
  const field = (name, label, { type, ...props }) => <label className="field"><span>{label}</span>{type === 'password' ? <PasswordInput name={name} required {...props} /> : <input name={name} type={type} required {...props} />}{state.fields[name] && <em>{state.fields[name]}</em>}</label>;
  return (
    <form onSubmit={submit} className="stack">
      {field('code', 'Reset code from your hosting settings', { autoComplete: 'off' })}
      {field('email', 'Email of the account', { type: 'email', autoComplete: 'username' })}
      {field('password', `New password, at least ${minPassword} characters`, { type: 'password', minLength: minPassword, autoComplete: 'new-password' })}
      {state.error && !Object.keys(state.fields).length && <p className="notice bad" role="alert">{state.error}</p>}
      <button className="primary" disabled={state.busy}>Set new password</button>
    </form>
  );
}
