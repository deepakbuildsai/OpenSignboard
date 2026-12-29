export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <header className="page-head">
      <h1>This page does not exist</h1>
      <p>The address may be old, or have a typing mistake.</p>
      <p><a className="button" href="/">Go to the home page</a> <a href="/contact">Ask us</a></p>
    </header>
  );
}
