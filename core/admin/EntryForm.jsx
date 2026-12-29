'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { imageUrl } from '../media.js';
import Icon from './Icon.jsx';
import { send } from './request.js';

function Library({ onPick }) {
  const [state, setState] = useState({ images: null });
  useEffect(() => { send('GET', 'admin/images').then((result) => setState(result.ok ? { images: result.images } : { images: [], error: result.error })); }, []);
  if (state.error) return <em role="alert">{state.error}</em>;
  if (!state.images) return <p>Loading…</p>;
  if (!state.images.length) return <p>No pictures yet.</p>;
  return (
    <div className="library">
      {state.images.map((image) => (
        <button type="button" key={image.id} onClick={() => onPick(image)} aria-label={image.alt || 'Picture without description'}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl(image, image.widths[0])} alt="" loading="lazy" />
        </button>
      ))}
    </div>
  );
}

function ImageField({ image, onChange, onRemove }) {
  const [state, setState] = useState({});
  const pick = ({ id, width, height, widths, alt }) => { onChange({ id, width, height, widths, alt: image?.alt || alt }); setState({}); };
  async function upload(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setState({ busy: true });
    const result = await send('POST', 'admin/images', file);
    if (result.ok) onChange({ ...result.image, alt: image?.alt || '' });
    setState(result.ok ? {} : { error: result.error });
  }
  return (
    <div className="image-field">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image ? <img src={imageUrl(image, image.widths[0])} alt="" /> : <span className="no-image"><Icon name="image" /></span>}
      <div>
        <div className="buttons">
        <label className="file-button"><Icon name="upload" />{state.busy ? 'Uploading…' : image ? 'Change picture' : 'Choose picture'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} disabled={state.busy} /></label>
        <button type="button" onClick={() => setState({ library: !state.library })} aria-expanded={Boolean(state.library)}>Use an earlier one</button>
        {image && <button type="button" className="danger" onClick={onRemove}>Remove</button>}
        </div>
        {image && (
          <label className="field"><span>Describe the picture</span>
            <input value={image.alt} maxLength={200} onChange={(e) => onChange({ ...image, alt: e.target.value })} placeholder="For example: Houseboat on the Kerala backwaters at sunset" />
            <small>Google and screen readers use this.</small>
          </label>
        )}
        {state.error && <em role="alert">{state.error}</em>}
      </div>
      {state.library && <Library onPick={pick} />}
    </div>
  );
}

function MarkdownField({ id, value, onChange, maxLength }) {
  const box = useRef(null);
  function wrap(before, after = '', lineStart = false) {
    const { selectionStart: start, selectionEnd: end } = box.current;
    const from = lineStart ? value.lastIndexOf('\n', start - 1) + 1 : start;
    onChange(value.slice(0, from) + before + value.slice(from, end) + after + value.slice(end));
    requestAnimationFrame(() => { box.current.focus(); box.current.setSelectionRange(start + before.length, end + before.length); });
  }
  return (
    <div className="markdown-field">
      <div className="tools">
        <button type="button" onClick={() => wrap('## ', '', true)}>Heading</button>
        <button type="button" onClick={() => wrap('**', '**')}>Bold</button>
        <button type="button" onClick={() => wrap('- ', '', true)}>List</button>
        <button type="button" onClick={() => wrap('[', '](/contact)')}>Link</button>
      </div>
      <textarea id={id} ref={box} rows={14} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      <small>Leave an empty line between paragraphs.</small>
    </div>
  );
}

/** Short answers stand next to each other, long ones get the full width. */
const isShort = (field) => ['number', 'date', 'select', 'relation'].includes(field.type) || (field.type === 'text' && field.maxLength <= 90 && !field.required);
/** Choices about where something appears stand at the side, next to the publishing options. */
const isAside = (field) => ['boolean', 'relation', 'select'].includes(field.type) || field.name === 'order';

/** Puts the fields on cards: short ones together, and every long text, list or picture on its own. Keeps their order. */
function toCards(fields) {
  const cards = [];
  for (const field of fields) {
    const kind = ['markdown', 'items', 'image', 'images'].includes(field.type) ? field.name : field.type === 'list' ? 'list' : 'basic';
    if (cards.at(-1)?.kind === kind) cards.at(-1).fields.push(field);
    else cards.push({ kind, fields: [field] });
  }
  return cards;
}

function Field({ field, value, onChange, choices, error }) {
  const id = useId();
  const text = value ?? '';
  const move = (list, from, to) => { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; };
  let input;
  if (field.type === 'boolean') {
    return <label className="check"><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} /> {field.label}</label>;
  }
  if (field.type === 'textarea') input = <textarea id={id} rows={3} value={text} onChange={(e) => onChange(e.target.value)} />;
  else if (field.type === 'markdown') input = <MarkdownField id={id} value={text} onChange={onChange} />;
  else if (field.type === 'number') input = <input id={id} type="number" step="any" min={field.min} max={field.max} value={text} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />;
  else if (field.type === 'date') input = <input id={id} type="date" value={text} onChange={(e) => onChange(e.target.value)} />;
  else if (field.type === 'select') input = <select id={id} value={text} onChange={(e) => onChange(e.target.value)}><option value="">Choose…</option>{field.options.map((option) => <option key={option}>{option}</option>)}</select>;
  else if (field.type === 'relation') input = <select id={id} value={text} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}><option value="">None</option>{choices[field.to].map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>;
  else if (field.type === 'list') input = <><textarea id={id} rows={5} value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} /><small>One per line.</small></>;
  else if (field.type === 'image') input = <ImageField image={value} onChange={onChange} onRemove={() => onChange(null)} />;
  else if (field.type === 'images') {
    const images = value || [];
    input = (
      <div className="stack">
        {images.map((image, i) => <ImageField key={image.id} image={image} onChange={(next) => onChange(images.map((old, j) => (j === i ? next : old)))} onRemove={() => onChange(images.filter((_, j) => j !== i))} />)}
        <ImageField key="new" onChange={(next) => onChange([...images, next])} />
      </div>
    );
  } else if (field.type === 'items') {
    const items = value || [];
    const label = field.itemLabel || 'item';
    input = (
      <div className="stack">
        {items.map((item, i) => (
          <div className="item" key={i}>
            <div className="item-head">
              <strong>{label[0].toUpperCase() + label.slice(1)} {i + 1}</strong>
              <button type="button" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))} aria-label={`Move ${label} ${i + 1} up`}><Icon name="up" /></button>
              <button type="button" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))} aria-label={`Move ${label} ${i + 1} down`}><Icon name="down" /></button>
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${label} ${i + 1}`}><Icon name="trash" /></button>
            </div>
            {field.fields.map((sub) => <Field key={sub.name} field={sub} value={item[sub.name]} choices={choices} onChange={(next) => onChange(items.map((old, j) => (j === i ? { ...old, [sub.name]: next } : old)))} />)}
          </div>
        ))}
        <button type="button" onClick={() => onChange([...items, {}])}><Icon name="plus" />Add {label}</button>
      </div>
    );
  } else input = <input id={id} type="text" value={text} onChange={(e) => onChange(e.target.value)} />;

  const single = !['image', 'images', 'items'].includes(field.type);
  const length = String(text).length;
  return (
    <div className={isShort(field) ? 'field short' : 'field'} role={single ? undefined : 'group'} aria-label={single ? undefined : field.label}>
      {single ? <label htmlFor={id}>{field.label}{field.required && <span className="required"> (required)</span>}{field.maxLength && length > field.maxLength * 0.7 && <span className={length > field.maxLength ? 'length over' : 'length'}>{length} of {field.maxLength}</span>}</label> : <span>{field.label}</span>}
      {field.help && <small>{field.help}</small>}
      {input}
      {error && <em>{error}</em>}
    </div>
  );
}

/** How the page may look in Google, updated while typing. */
function SearchPreview({ title, description, address }) {
  return (
    <div className="search-preview" aria-label="Preview in Google">
      <span>{address}</span>
      <strong>{title.length > 60 ? `${title.slice(0, 58)}…` : title || 'Title'}</strong>
      <p>{description.length > 155 ? `${description.slice(0, 154)}…` : description || 'Add a summary so Google can show a description here.'}</p>
    </div>
  );
}

/** An ISO time as the value of a date and time box, in the owner's own time zone. */
const toLocal = (iso) => new Date(new Date(iso) - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const isPlanned = (values) => values.status === 'published' && new Date(values.publishedAt) > new Date();

export default function EntryForm({ type, entry, fields, seoFields, choices, siteUrl }) {
  const [values, setValues] = useState(entry || {});
  const [slug, setSlug] = useState(entry?.slug || '');
  const [publishAt, setPublishAt] = useState('');
  const [state, setState] = useState({ fields: {} });
  const [dirty, setDirty] = useState(false);
  const leaving = useRef(false);
  const set = (name, value) => { setValues((old) => ({ ...old, [name]: value })); setDirty(true); };

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => { if (!leaving.current) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Filled in the browser, because the server may be in another time zone.
  useEffect(() => { if (entry && isPlanned(entry)) setPublishAt(toLocal(entry.publishedAt)); }, [entry]);

  // Shows the first field that needs a correction.
  useEffect(() => {
    if (Object.keys(state.fields).length) document.querySelector('.entry-form .field > em')?.parentElement.scrollIntoView({ block: 'center' });
  }, [state.fields]);

  async function save(status) {
    setState({ busy: status, fields: {} });
    const result = await send(entry ? 'PUT' : 'POST', `admin/entries/${type.name}${entry ? `/${entry.id}` : ''}`, { ...values, slug, status, publishAt: publishAt ? new Date(publishAt).toISOString() : '' });
    if (!result.ok) { setState({ error: result.error, fields: result.fields }); return; }
    if (!entry) {
      leaving.current = true; // saved, so do not ask about unsaved changes
      window.location.assign(`/admin/content/${type.name}/${result.entry.id}`);
      return;
    }
    setDirty(false);
    setSlug(result.entry.slug);
    setValues(result.entry);
    setPublishAt(isPlanned(result.entry) ? toLocal(result.entry.publishedAt) : '');
    setState({ saved: status, fields: {} });
  }

  const published = values.status === 'published';
  const planned = published && Boolean(publishAt) && new Date(publishAt) > new Date();
  const base = `${siteUrl}${type.path === '/' ? '' : type.path}`;
  const title = values[type.titleField] || '';
  const aside = fields.filter(isAside);
  const render = (field) => <Field key={field.name} field={field} value={values[field.name]} onChange={(value) => set(field.name, value)} choices={choices} error={state.fields[field.name]} />;
  return (
    <form className="entry-form" onSubmit={(event) => { event.preventDefault(); save(published ? 'published' : 'draft'); }}>
      <div className="columns">
        <div className="stack">
          {toCards(fields.filter((field) => !isAside(field))).map((card) => <section className={`card fields ${card.kind === 'list' ? 'lists' : ''}`} key={card.fields[0].name}>{card.fields.map(render)}</section>)}
          {type.path && !type.single && (
            <fieldset className="card">
              <legend>In Google</legend>
              <SearchPreview title={values.seoTitle || title} description={values.seoDescription || values.summary || ''} address={`${base}/${slug || '…'}`} />
              {seoFields.map(render)}
              <div className="field">
                <label htmlFor="slug">Page address</label>
                <input id="slug" value={slug} onChange={(e) => { setSlug(e.target.value); setDirty(true); }} placeholder="Made from the title" />
                <small>{entry ? 'If you change it, visitors and Google are sent from the old address to the new one.' : 'Leave empty to make it from the title.'}</small>
                {state.fields.slug && <em>{state.fields.slug}</em>}
              </div>
            </fieldset>
          )}
        </div>
        <div className="stack aside">
          <fieldset className="card">
            <legend>Publishing</legend>
            <p><span className={`pill ${planned ? 'wait' : published ? 'good' : ''}`}>{planned ? 'Planned' : published ? 'On the website' : 'Draft'}</span>{!published && <span className="quiet"> Only you and your team can see it.</span>}</p>
            {entry && type.path && <a className="button" href={values.url || type.path} target="_blank" rel="noreferrer"><Icon name="open" />{published && !planned ? 'View page' : 'Preview'}</a>}
            <div className="field">
              <label htmlFor="publish-at">Publish later</label>
              <input id="publish-at" type="datetime-local" value={publishAt} onChange={(e) => { setPublishAt(e.target.value); setDirty(true); }} />
              <small>Leave empty to publish at once.</small>
              {state.fields.publishAt && <em>{state.fields.publishAt}</em>}
            </div>
          </fieldset>
          {aside.length > 0 && <fieldset className="card"><legend>Where it appears</legend>{aside.map(render)}</fieldset>}
        </div>
      </div>
      <div className="save-bar">
        <span role="status">{!dirty && state.saved && <><Icon name="check" />{state.saved === 'published' ? (planned ? 'Saved. It goes live at the time you chose.' : 'Saved. The website shows it now.') : 'Draft saved. Visitors cannot see it.'}</>}{dirty && !state.error && 'You have unsaved changes.'}</span>
        {state.error && <em role="alert">{state.error}</em>}
        <div className="buttons">
          {published
            ? <><button type="button" onClick={() => save('draft')} disabled={Boolean(state.busy)}>Hide from website</button><button type="button" className="primary" onClick={() => save('published')} disabled={Boolean(state.busy)}>{state.busy ? 'Saving…' : 'Save changes'}</button></>
            : <><button type="button" onClick={() => save('draft')} disabled={Boolean(state.busy)}>{state.busy === 'draft' ? 'Saving…' : 'Save draft'}</button><button type="button" className="primary" onClick={() => save('published')} disabled={Boolean(state.busy)}>{state.busy === 'published' ? 'Publishing…' : 'Publish'}</button></>}
        </div>
      </div>
    </form>
  );
}
