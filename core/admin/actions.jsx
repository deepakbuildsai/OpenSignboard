'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { send } from './request.js';
import Icon from './Icon.jsx';
import { ConfirmDialog, PasswordInput } from './ui.jsx';

/** A button that calls the API, then refreshes the page or opens another one. */
export function ActionButton({ method, path, body, children, confirm, busy: busyText = 'Working…', done, goTo, className, icon }) {
  const router = useRouter();
  const [state, setState] = useState({});
  async function run() {
    setState({ busy: true });
    const result = await send(method, path, body);
    if (!result.ok) return setState({ error: result.error });
    setState({ done: typeof done === 'string' ? done.replace('{to}', result.to || '') : '' });
    if (goTo) window.location.assign(goTo);
    else router.refresh();
  }
  return (
    <span className="action">
      <button type="button" className={className} onClick={() => (confirm ? setState({ asking: true }) : run())} disabled={state.busy}>{icon && <Icon name={icon} />}{state.busy ? busyText : children}</button>
      {state.asking && <ConfirmDialog text={confirm} action={children} danger={method === 'DELETE'} onAnswer={(yes) => { setState({}); if (yes) run(); }} />}
      {state.error && <em role="alert">{state.error}</em>}
      {state.done && <span role="status">{state.done}</span>}
    </span>
  );
}

/** Uploads pictures one after the other, so a small server is not overloaded. */
export function UploadPictures() {
  const router = useRouter();
  const [state, setState] = useState({ errors: [] });
  async function upload(event) {
    const files = [...event.target.files];
    event.target.value = '';
    if (!files.length) return;
    const errors = [];
    for (const [i, file] of files.entries()) {
      setState({ busy: files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : 'Uploading…', errors: [] });
      const result = await send('POST', 'admin/images', file);
      if (!result.ok) errors.push(`${file.name}: ${result.error}`);
    }
    const added = files.length - errors.length;
    setState({ done: added ? `${added} ${added === 1 ? 'picture' : 'pictures'} added.` : '', errors });
    router.refresh();
  }
  return (
    <div className="upload">
      <label className="drop"><Icon name="upload" /><strong>{state.busy || 'Drop pictures here, or click to choose'}</strong><small>JPG, PNG, WebP or AVIF. Large photos are made smaller for you.</small><input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} disabled={Boolean(state.busy)} /></label>
      <span role="status">{state.done}</span>
      {state.errors.map((error) => <em role="alert" key={error}>{error}</em>)}
    </div>
  );
}

export function SettingsForm({ groups, values }) {
  const [state, setState] = useState({ fields: {} });
  async function submit(event) {
    event.preventDefault();
    setState({ busy: true, fields: {} });
    const result = await send('PUT', 'admin/settings', Object.fromEntries(new FormData(event.currentTarget)));
    setState(result.ok ? { saved: true, fields: {} } : { error: result.error, fields: result.fields });
  }
  return (
    <form className="settings" onSubmit={submit} onChange={() => state.saved && setState({ fields: {} })}>
      {groups.map((group) => (
        <fieldset className="card split" key={group.group}>
          <legend>{group.group}</legend>
          <p className="split-text">{group.about}</p>
          <div className="stack">
            {group.fields.map((field) => (
              <label className="field" key={field.name}>
                <span>{field.label}</span>
                <input name={field.name} defaultValue={values[field.name]} type={field.kind || 'text'} required={field.required} />
                {field.help && <small>{field.help}</small>}
                {state.fields[field.name] && <em>{state.fields[field.name]}</em>}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="save-bar">
        <button className="primary" disabled={state.busy}>{state.busy ? 'Saving…' : 'Save settings'}</button>
        <span role="status">{state.saved && <><Icon name="check" />Saved. The website shows it now.</>}</span>
        {state.error && <em role="alert">{state.error}</em>}
      </div>
    </form>
  );
}

export function PasswordForm({ minPassword }) {
  const [state, setState] = useState({ fields: {} });
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true, fields: {} });
    const result = await send('POST', 'admin/password', Object.fromEntries(new FormData(form)));
    if (result.ok) form.reset();
    setState(result.ok ? { saved: true, fields: {} } : { error: result.error, fields: result.fields });
  }
  return (
    <form onSubmit={submit}>
      <fieldset className="card">
        <legend>Password</legend>
        <label className="field"><span>Current password</span><PasswordInput name="current" required autoComplete="current-password" />{state.fields.current && <em>{state.fields.current}</em>}</label>
        <label className="field"><span>New password</span><PasswordInput name="password" required minLength={minPassword} autoComplete="new-password" /><small>At least {minPassword} characters. Other devices will be signed out.</small>{state.fields.password && <em>{state.fields.password}</em>}</label>
        <div className="buttons"><button className="primary" disabled={state.busy}>Change password</button><span role="status">{state.saved && 'Password changed.'}</span></div>
        {state.error && !Object.keys(state.fields).length && <em role="alert">{state.error}</em>}
      </fieldset>
    </form>
  );
}

export function RestoreForm() {
  const input = useRef(null);
  const [state, setState] = useState({});
  async function restore() {
    const file = input.current.files[0];
    setState({ busy: true });
    const result = await send('POST', 'admin/restore', file);
    setState(result.ok ? { done: `Restored ${result.entries} items and ${result.pictures} pictures.` } : { error: result.error });
  }
  return (
    <form className="stack" onSubmit={(event) => { event.preventDefault(); setState({ asking: true }); }}>
      <label className="field"><span>Backup ZIP file</span><input ref={input} type="file" accept=".zip,application/zip" required /></label>
      <div className="buttons"><button disabled={state.busy}>{state.busy ? 'Restoring…' : 'Restore this backup'}</button><span role="status">{state.done}</span></div>
      {state.asking && <ConfirmDialog text="Replace everything with this backup? All content, settings and enquiries are replaced. Download a new backup first if you are not sure." action="Restore" danger onAnswer={(yes) => { setState({}); if (yes) restore(); }} />}
      {state.error && <em role="alert">{state.error}</em>}
    </form>
  );
}
