'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** Asks before something that cannot be undone. The first sentence of the text becomes the headline. */
export function ConfirmDialog({ text, action, danger, onAnswer }) {
  const box = useRef(null);
  useEffect(() => { box.current.showModal(); }, []);
  const [, question, rest] = text.match(/^(.*?[.?!])\s*(.*)$/s) || [null, text, ''];
  return createPortal(
    <dialog ref={box} className="confirm" aria-labelledby="confirm-title" onCancel={(event) => { event.preventDefault(); onAnswer(false); }}>
      <h2 id="confirm-title">{question}</h2>
      {rest && <p>{rest}</p>}
      <div className="buttons">
        <button type="button" onClick={() => onAnswer(false)}>Cancel</button>
        <button type="button" className={danger ? 'primary destructive' : 'primary'} onClick={() => onAnswer(true)}>{action}</button>
      </div>
    </dialog>,
    document.body,
  );
}

/** A password box that can show what was typed, which prevents many failed logins. */
export function PasswordInput(props) {
  const [shown, setShown] = useState(false);
  return (
    <span className="password">
      <input {...props} type={shown ? 'text' : 'password'} />
      <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? 'Hide password' : 'Show password'}>{shown ? 'Hide' : 'Show'}</button>
    </span>
  );
}
