// Stands in for Hostinger's tool in the tests. It keeps its state in a file and never uses the internet.
import fs from 'node:fs';
const file = process.env.FAKE_STATE;
const state = JSON.parse(fs.readFileSync(file, 'utf8'));
const args = process.argv.slice(2);
const value = (name) => args[args.indexOf(name) + 1];
const answer = (data, code = 0) => { fs.writeFileSync(file, JSON.stringify(state)); if (data !== undefined) console.log(typeof data === 'string' ? data : JSON.stringify(data)); process.exit(code); };
state.calls.push(args.filter((arg) => !['--no-input', '--format', 'json'].includes(arg)).join(' '));
const command = args.slice(0, 3).join(' ');
if (command.startsWith('auth status')) answer(`API token: not set\nOAuth sign-in: ${state.signedIn ? 'signed in, access token valid until later' : 'not signed in'}`);
if (command.startsWith('auth login')) { state.signedIn = true; answer('Signed in.'); }
if (!state.signedIn) { state.surprise = true; answer({ error: 'not signed in' }, 3); }
if (command === 'hosting orders list') answer({ data: state.orders });
if (args[0] === 'up') {
  if (args.includes('--dry-run')) answer({ domain: value('--domain'), files: 140, skippedFiles: ['.env'] });
  const domain = args.includes('--create') ? 'new-site.hostingersite.com' : value('--domain');
  if (args.includes('--create')) { state.created += 1; state.env = {}; }
  if (state.failBuild) { state.failBuild = false; answer({ domain, error: 'build failed' }, 1); }
  state.uploads += 1;
  answer({ domain, buildState: 'completed' });
}
if (command === 'hosting nodejs list-environment-variables') answer({ data: Object.keys(state.env).map((key) => ({ key, value: '********' })) });
if (command === 'hosting nodejs replace-environment-variables') { state.env = Object.fromEntries(JSON.parse(fs.readFileSync(0, 'utf8')).map((item) => [item.key, item.value])); answer({ message: 'ok' }); }
if (command === 'hosting databases setup-website') { if (state.env.DATABASE_URL) answer({ message: 'exists' }, 5); state.env.DATABASE_URL = 'mysql://hidden'; answer({ message: 'ok' }); }
if (command === 'hosting nodejs restart-application') answer({ message: 'ok' });
answer({ error: `unexpected: ${args.join(' ')}` }, 2);
