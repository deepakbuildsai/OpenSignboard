import { getBusiness } from '../settings.js';
import Icon from './Icon.jsx';

/** The frame of every screen without a login: sign in, set up, forgot password. */
export default async function Gate({ title, text, children }) {
  const { name } = await getBusiness();
  return (
    <div className="gate">
      <header><span className="monogram" aria-hidden="true">{name.trim()[0]?.toUpperCase()}</span><strong>{name}</strong></header>
      <main>
        <h1>{title}</h1>
        {text && <p className="lead">{text}</p>}
        {children}
      </main>
      <p className="gate-back"><a href="/"><Icon name="open" />Go to the website</a></p>
    </div>
  );
}
