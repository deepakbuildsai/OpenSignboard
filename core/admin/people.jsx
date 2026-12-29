'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { send } from './request.js';
import { PasswordInput } from './ui.jsx';

export function AddPersonForm({ minPassword }) {
  const router = useRouter();
  const [state, setState] = useState({ fields: {} });
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true, fields: {} });
    const result = await send('POST', 'admin/users', Object.fromEntries(new FormData(form)));
    if (!result.ok) return setState({ error: result.error, fields: result.fields });
    form.reset();
    setState({ saved: true, fields: {} });
    return router.refresh();
  }
  return (
    <form onSubmit={submit}>
      <fieldset className="card">
        <legend>Add a person</legend>
        <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="off" />{state.fields.email && <em>{state.fields.email}</em>}</label>
        <label className="field"><span>First password</span><input name="password" type="text" required minLength={minPassword} autoComplete="off" /><small>At least {minPassword} characters. Give it to the person yourself, and ask them to change it under My account.</small>{state.fields.password && <em>{state.fields.password}</em>}</label>
        <label className="field"><span>May do</span>
          <select name="role" defaultValue="editor"><option value="editor">Editor: content, pictures and enquiries</option><option value="owner">Owner: everything, also settings, people and backups</option></select>
        </label>
        <div className="buttons"><button className="primary" disabled={state.busy}>Add person</button><span role="status">{state.saved && 'Added.'}</span></div>
        {state.error && !Object.keys(state.fields).length && <em role="alert">{state.error}</em>}
      </fieldset>
    </form>
  );
}

export function TwoStepForm({ on }) {
  const router = useRouter();
  const [state, setState] = useState({});
  async function start() {
    setState({ busy: true });
    const result = await send('GET', 'admin/two-step');
    setState(result.ok ? { secret: result.secret, qr: result.qr } : { error: result.error });
  }
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const { secret, qr } = state;
    const result = await send(on ? 'DELETE' : 'POST', 'admin/two-step', { ...data, secret });
    if (!result.ok) return setState({ secret, qr, error: result.error });
    setState({ codes: result.codes });
    return on && router.refresh();
  }
  if (state.codes) {
    return (
      <fieldset className="card">
        <legend>Two-step login is on</legend>
        <p className="notice">Save these recovery codes now. They are shown only once. Each one lets you sign in one time without your phone.</p>
        <pre>{state.codes.join('\n')}</pre>
        <button type="button" className="primary" onClick={() => window.location.reload()}>I have saved them</button>
      </fieldset>
    );
  }
  const password = <label className="field"><span>Your password</span><PasswordInput name="password" required autoComplete="current-password" /></label>;
  return (
    <form onSubmit={submit}>
      <fieldset className="card">
        <legend>Two-step login</legend>
        {on && <><p><span className="pill good">On</span> You need a code from your phone to sign in.</p>{password}<button>Turn it off</button></>}
        {!on && !state.qr && <><p>Protects your website even if someone learns your password. You need an authenticator app on your phone, such as Google Authenticator.</p><button type="button" className="primary" onClick={start} disabled={state.busy}>Turn it on</button></>}
        {!on && state.qr && (
          <>
            <p>1. Scan this picture with your authenticator app, or type the key by hand.</p>
            <div className="qr" dangerouslySetInnerHTML={{ __html: state.qr }} />
            <p><code>{state.secret.match(/.{4}/g).join(' ')}</code></p>
            <label className="field"><span>2. Enter the 6-digit code from the app</span><input name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} /></label>
            {password}
            <button className="primary">Turn on two-step login</button>
          </>
        )}
        {state.error && <em role="alert">{state.error}</em>}
      </fieldset>
    </form>
  );
}
