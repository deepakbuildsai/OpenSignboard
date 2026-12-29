import { notFound } from 'next/navigation';
import config from '../../site.config.js';
import { sitePages } from '../../site/pages.js';
import { hasOwner, listUsers, MIN_PASSWORD, RESET_CODE_LENGTH } from '../auth.js';
import { listAutoBackups } from '../backup.js';
import { allFields, contentTypes, getType, seoFieldNames } from '../content-types.js';
import { countNewEnquiries, listEnquiries } from '../enquiries.js';
import { findById, isLive, listAll, listEntries, listVersions } from '../entries.js';
import { listImages } from '../images.js';
import { mailConfigured } from '../mail.js';
import { countSamples } from '../samples.js';
import { checkEntries } from '../seo-check.js';
import { getBusiness, readSettings, SETTINGS } from '../settings.js';
import { imageUrl } from '../media.js';
import { currentUser, onTestAddress, paginate, siteUrl } from '../site.jsx';
import { ActionButton, PasswordForm, RestoreForm, SettingsForm, UploadPictures } from './actions.jsx';
import EntryForm from './EntryForm.jsx';
import Gate from './Gate.jsx';
import Icon from './Icon.jsx';
import { typeIcon } from './type-icon.js';
import LoginForm, { ResetForm } from './LoginForm.jsx';
import { AddPersonForm, TwoStepForm } from './people.jsx';

const when = (iso) => new Intl.DateTimeFormat(config.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: config.timeZone }).format(new Date(iso));
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The top of every screen: where you are, and what you can do here. */
function Head({ title, back, text, children }) {
  return (
    <header className="head">
      {back && <a className="back" href={back.href}>{back.label}</a>}
      <div className="head-row"><h1>{title}</h1>{children && <div className="buttons">{children}</div>}</div>
      {text && <p className="lead">{text}</p>}
    </header>
  );
}

/** Links that show a part of a list. `options` are [value, label, count]; the empty value shows everything. */
function Filter({ path, name, value, options }) {
  return (
    <nav className="filter" aria-label="Show">
      {options.map(([option, label, count]) => (
        <a key={option} href={option ? `${path}?${name}=${option}` : path} aria-current={option === value ? 'true' : undefined}>{label} <span>{count}</span></a>
      ))}
    </nav>
  );
}

/** Page links that keep the search and the filter. */
function Pager({ path, query = {}, current, total }) {
  if (total < 2) return null;
  const to = (page) => `${path}?${new URLSearchParams({ ...Object.fromEntries(Object.entries(query).filter(([, v]) => v)), page })}`;
  return (
    <nav className="pager" aria-label="Pages">
      {current > 1 && <a className="button" href={to(current - 1)} rel="prev">Previous</a>}
      <span>Page {current} of {total}</span>
      {current < total && <a className="button" href={to(current + 1)} rel="next">Next</a>}
    </nav>
  );
}

const Empty = ({ icon, title, children }) => <div className="empty"><Icon name={icon} /><h2>{title}</h2>{children}</div>;

const stateOf = (entry) => (entry.status === 'draft' ? 'draft' : isLive(entry) ? 'live' : 'planned');
function Status({ entry }) {
  const state = stateOf(entry);
  if (state === 'draft') return <span className="pill">Draft</span>;
  return state === 'live' ? <span className="pill good">On the website</span> : <span className="pill wait">Planned for {when(entry.publishedAt)}</span>;
}

function Thumb({ image, icon }) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return image ? <img className="thumb" src={imageUrl(image, image.widths[0])} alt="" loading="lazy" /> : <span className="thumb"><Icon name={icon} /></span>;
}

async function Dashboard({ user }) {
  const [enquiries, entries, samples, business, saved] = await Promise.all([listEnquiries(), listAll(), countSamples(), getBusiness(), readSettings()]);
  const fixes = checkEntries(entries, { sitePaths: sitePages }).filter((page) => page.problems.some((p) => p.level === 'fix')).length;
  const backupAge = saved.lastBackup ? Math.floor((Date.now() - new Date(saved.lastBackup)) / 864e5) : null;
  const go = (href, label) => <a className="button" href={href}>{label}</a>;
  // [show it?, what to do, why, button]
  const ownerTodo = user.role !== 'owner' ? [] : [
    [Boolean(process.env.RESET_CODE), 'Remove the reset code', <>Delete <code>RESET_CODE</code> from your hosting settings. It is only needed to reset a login.</>],
    [backupAge === null || backupAge > 30, 'Download a backup', backupAge === null ? 'You have none yet.' : `The last one is ${backupAge} days old.`, go('/admin/backup', 'Open backup')],
    [!user.twoStep, 'Turn on two-step login', 'Protects the website if someone learns your password.', go('/admin/account', 'Turn on')],
    [onTestAddress(), 'Connect your real domain', <>This is a test address, so the website is hidden from Google. After connecting your domain, set <code>SITE_URL</code> on your hosting to that address and restart the app.</>],
    [samples === 0 && entries.length < 5, 'Fill your website', 'It is still quite empty. Add your own content, or load examples to see how it can look.', <ActionButton key="add" method="POST" path="admin/samples" body={{}} busy="Adding…">Add the examples</ActionButton>],
    [samples > 0, 'Replace the examples', `${plural(samples, 'example item is', 'example items are')} still visible to visitors.`, go(`/admin/content/${entries.find((entry) => entry.sample)?.type || 'pages'}`, 'Show them')],
    [!business.phone, 'Add your phone number', 'So visitors can call you.', go('/admin/settings', 'Add')],
    [!business.city, 'Add your address', 'Helps you appear in local searches.', go('/admin/settings', 'Add')],
    [!mailConfigured(), 'Turn on email alerts', <>Add the <code>SMTP_</code> settings on your hosting. Until then, check Enquiries here every day.</>],
    [!business.searchConsole, 'Connect Google Search Console', 'Shows which searches bring visitors.', go('/admin/settings', 'Connect')],
  ];
  const todo = [[fixes > 0, `Fix ${plural(fixes, 'page')} for Google`, 'The SEO check found something only you can improve.', go('/admin/seo', 'Show')], ...ownerTodo].filter(([show]) => show);
  const fresh = enquiries.filter((e) => e.status === 'new');
  const live = entries.filter((entry) => isLive(entry)).length;
  const drafts = entries.filter((entry) => entry.status === 'draft').length;
  const recent = [...entries].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 5);
  return (
    <>
      <Head title="Overview" text={fresh.length ? `You have ${plural(fresh.length, 'new enquiry', 'new enquiries')} to answer.` : 'No enquiries are waiting for an answer.'}>
        <a className="button" href="/" target="_blank" rel="noreferrer"><Icon name="open" />View website</a>
      </Head>
      <ul className="figures">
        <li className={fresh.length ? 'attention' : undefined}><a href="/admin/enquiries?show=new"><strong>{fresh.length}</strong> New enquiries</a></li>
        <li><a href="/admin/enquiries"><strong>{enquiries.length}</strong> Enquiries in total</a></li>
        <li><strong>{live}</strong> Items on the website</li>
        <li><strong>{drafts}</strong> {drafts === 1 ? 'Draft' : 'Drafts'}</li>
      </ul>
      <div className="columns">
        <div className="stack">
          <section className="card">
            <div className="card-head"><h2>Latest enquiries</h2>{enquiries.length > 0 && <a href="/admin/enquiries">Show all</a>}</div>
            {enquiries.length === 0 ? <p className="quiet">Messages from the forms on your website appear here.</p> : (
              <ul className="rows">{enquiries.slice(0, 5).map((e) => (
                <li key={e.id}>
                  <span className="monogram" aria-hidden="true">{e.name[0]?.toUpperCase()}</span>
                  <div><a href={`/admin/enquiries#enquiry-${e.id}`}>{e.name}</a><small>{when(e.createdAt)}</small></div>
                  {e.status === 'new' ? <span className="pill wait">New</span> : <span className="pill">Answered</span>}
                </li>
              ))}</ul>
            )}
          </section>
          <section className="card">
            <div className="card-head"><h2>Last changes</h2></div>
            {recent.length === 0 ? <p className="quiet">Nothing here yet.</p> : (
              <ul className="rows">{recent.map((entry) => {
                const type = getType(entry.type);
                return (
                  <li key={entry.id}>
                    <Thumb image={entry.image} icon={typeIcon(type.name)} />
                    <div><a href={`/admin/content/${type.name}/${entry.id}`}>{entry[type.titleField]}</a><small>{type.singular}, {when(entry.updatedAt)}</small></div>
                    <Status entry={entry} />
                  </li>
                );
              })}</ul>
            )}
          </section>
        </div>
        <div className="stack">
          <section className="card">
            <div className="card-head"><h2>Add something new</h2></div>
            <ul className="shortcuts">{contentTypes.map((type) => <li key={type.name}><a href={`/admin/content/${type.name}/new`}><Icon name={typeIcon(type.name)} />{type.singular}</a></li>)}</ul>
          </section>
          <section className="card">
            <div className="card-head"><h2>{todo.length ? 'To do' : 'Everything is set up'}</h2>{todo.length > 0 && <span className="pill">{todo.length}</span>}</div>
            {todo.length > 0 && <ul className="todo">{todo.map(([, title, text, button]) => <li key={title}><div><strong>{title}</strong><p>{text}</p></div>{button}</li>)}</ul>}
          </section>
        </div>
      </div>
    </>
  );
}

async function ContentList({ type, query }) {
  const path = `/admin/content/${type.name}`;
  const entries = await listEntries(type.name, { drafts: true });
  const search = String(query.q || '').trim();
  const count = (state) => entries.filter((entry) => stateOf(entry) === state).length;
  const options = [['', 'All', entries.length], ['live', 'On the website', count('live')], ['draft', 'Drafts', count('draft')], ['planned', 'Planned', count('planned')]].filter(([value, , n]) => !value || n);
  const show = options.some(([value]) => value === query.show) ? query.show : '';
  const found = entries.filter((entry) => (!show || stateOf(entry) === show) && String(entry[type.titleField]).toLowerCase().includes(search.toLowerCase()));
  const { items, current, total } = paginate(found, query.page, 50);
  const samples = entries.filter((entry) => entry.sample).length;
  const picture = type.fields.find((field) => field.type === 'image')?.name;
  const add = <a className="button primary" href={`${path}/new`}><Icon name="plus" />Add {type.singular.toLowerCase()}</a>;
  return (
    <>
      <Head title={type.plural}>{add}</Head>
      {samples > 0 && <div className="notice"><p>Items marked “Example” came with the website. Edit them to make them yours.</p><ActionButton method="DELETE" path="admin/samples" confirm="Remove every example item in all sections? Items you have edited are kept.">Remove all examples</ActionButton></div>}
      {entries.length === 0 ? <Empty icon={typeIcon(type.name)} title="Nothing here yet"><p>What you add appears on the website as soon as you publish it.</p>{add}</Empty> : (
        <section className="card flush">
          <div className="list-tools">
            <Filter path={path} name="show" value={show} options={options} />
            {(entries.length > 8 || search) && (
              <form className="search" role="search">
                {show && <input type="hidden" name="show" value={show} />}
                <Icon name="search" /><input type="search" name="q" defaultValue={search} aria-label={`Find by ${type.fields[0].label.toLowerCase()}`} placeholder="Find by name" /><button>Find</button>
              </form>
            )}
          </div>
          {found.length === 0 ? <p className="quiet pad">Nothing found{search && ` for “${search}”`}. <a href={path}>Show all</a></p> : (
            <table>
              <thead><tr><th>{type.fields[0].label}</th><th>Status</th><th>Last change</th></tr></thead>
              <tbody>{items.map((entry) => (
                <tr key={entry.id}>
                  <td><div className="cell">{picture && <Thumb image={entry[picture]} icon={typeIcon(type.name)} />}<a className="row-link" href={`${path}/${entry.id}`}>{entry[type.titleField]}</a></div></td>
                  <td><Status entry={entry} />{entry.sample && <span className="pill sample">Example</span>}</td>
                  <td>{when(entry.updatedAt)}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </section>
      )}
      <Pager path={path} query={{ q: search, show }} current={current} total={total} />
    </>
  );
}

async function ContentEdit({ type, id }) {
  const entry = id === 'new' ? null : await findById(type.name, Number(id) || 0);
  if (id !== 'new' && !entry) notFound();
  const targets = [...new Set(type.fields.filter((f) => f.type === 'relation').map((f) => f.to))];
  const choices = Object.fromEntries(await Promise.all(targets.map(async (name) => (
    [name, (await listEntries(name, { drafts: true })).map((e) => ({ id: e.id, title: e[getType(name).titleField] }))]
  ))));
  const plain = ({ name, titleField, path }) => ({ name, titleField, path: path || null });
  return (
    <>
      <Head back={{ href: `/admin/content/${type.name}`, label: type.plural }} title={entry ? entry[type.titleField] : `New ${type.singular.toLowerCase()}`}>
        {entry && <ActionButton method="DELETE" path={`admin/entries/${type.name}/${entry.id}`} confirm="Delete this for good? To only hide it, use “Hide from website”." goTo={`/admin/content/${type.name}`} className="danger" icon="trash">Delete</ActionButton>}
      </Head>
      <EntryForm key={entry?.id || 'new'} type={plain(type)} entry={entry} fields={JSON.parse(JSON.stringify(type.fields))} seoFields={allFields(type).filter((f) => seoFieldNames.includes(f.name))} choices={choices} siteUrl={await siteUrl()} />
      {entry && <Versions type={type} entry={entry} />}
    </>
  );
}

async function Versions({ type, entry }) {
  const versions = await listVersions(entry.id);
  if (!versions.length) return null;
  return (
    <details className="card versions">
      <summary>Earlier versions ({versions.length})</summary>
      <ul>{versions.map((version) => (
        <li key={version.id}><span>Until {when(version.at)}{version.by && <>, changed by {version.by}</>}</span>
          <ActionButton method="POST" path={`admin/entries/${type.name}/${entry.id}/versions/${version.id}`} body={{}} confirm="Put this version back? The current one is kept in this list." goTo={`/admin/content/${type.name}/${entry.id}`}>Put back</ActionButton>
        </li>
      ))}</ul>
    </details>
  );
}

async function Pictures({ query }) {
  const images = await listImages();
  const { items, current, total } = paginate(images, query.page, 60);
  return (
    <>
      <Head title="Pictures" text="All pictures of your website. To show one, open an entry or page and choose “Use an earlier one”." />
      <UploadPictures />
      {images.length > 0 && <ul className="pictures">{items.map((image) => (
        <li key={image.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl(image, image.widths[0])} alt={image.alt} loading="lazy" />
          <div>{image.uses ? <span className="pill good">Used in {plural(image.uses, 'place')}</span> : <><span className="pill">Not used</span><ActionButton method="DELETE" path={`admin/images/${image.id}`} confirm="Delete this picture for good?" className="danger small" icon="trash">Delete</ActionButton></>}</div>
        </li>
      ))}</ul>}
      <Pager path="/admin/pictures" current={current} total={total} />
    </>
  );
}

async function Enquiries({ user, query }) {
  const enquiries = await listEnquiries();
  const fresh = enquiries.filter((e) => e.status === 'new');
  const show = ['new', 'done'].includes(query.show) ? query.show : '';
  const { items, current, total } = paginate(show ? enquiries.filter((e) => e.status === show) : enquiries, query.page, 50);
  return (
    <>
      <Head title="Enquiries" text="Messages from the forms on your website. Mark them as answered to keep track.">
        {user.role === 'owner' && enquiries.length > 0 && <a className="button" href="/api/admin/enquiries.csv" download><Icon name="download" />Download for Excel</a>}
      </Head>
      {enquiries.length === 0 ? <Empty icon="inbox" title="No enquiries yet"><p>Send yourself a test message from the contact page to see how it works.</p><a className="button" href="/contact" target="_blank" rel="noreferrer">Open the contact page</a></Empty>
        : <Filter path="/admin/enquiries" name="show" value={show} options={[['', 'All', enquiries.length], ['new', 'New', fresh.length], ['done', 'Answered', enquiries.length - fresh.length]]} />}
      {enquiries.length > 0 && items.length === 0 && <p className="quiet">{show === 'new' ? 'All enquiries are answered.' : 'Nothing here yet.'}</p>}
      <div className="stack">{items.map((e) => {
        const phone = e.phone.replace(/[^\d+]/g, '');
        return (
          <article className="card enquiry-card" id={`enquiry-${e.id}`} key={e.id}>
            <header>
              <span className="monogram" aria-hidden="true">{e.name[0]?.toUpperCase()}</span>
              <div><h2>{e.name}</h2><small>{when(e.createdAt)}{e.page && <> from <a href={e.page}>{e.page}</a></>}</small></div>
              {e.status === 'new' ? <span className="pill wait">New</span> : <span className="pill">Answered</span>}
            </header>
            {config.enquiry.fields.some((f) => e.extra[f.name]) && <dl>{config.enquiry.fields.filter((f) => e.extra[f.name]).map((f) => <div key={f.name}><dt>{f.short || f.label}</dt><dd>{e.extra[f.name]}</dd></div>)}</dl>}
            {e.message && <p className="message">{e.message}</p>}
            <div className="buttons">
              <a className="button" href={`tel:${phone}`}><Icon name="phone" />{e.phone}</a>
              {phone.startsWith('+') && <a className="button" href={`https://wa.me/${phone.slice(1)}`} target="_blank" rel="noreferrer"><Icon name="chat" />WhatsApp</a>}
              {e.email && <a className="button" href={`mailto:${e.email}`}><Icon name="mail" />{e.email}</a>}
              <span className="push" />
              <ActionButton method="PATCH" path={`admin/enquiries/${e.id}`} body={{ status: e.status === 'new' ? 'done' : 'new' }} className={e.status === 'new' ? 'primary' : undefined} icon={e.status === 'new' ? 'check' : undefined}>{e.status === 'new' ? 'Mark as answered' : 'Mark as new'}</ActionButton>
              {user.role === 'owner' && <ActionButton method="DELETE" path={`admin/enquiries/${e.id}`} confirm={`Delete the enquiry from ${e.name.replace(/[.?!]/g, '')} for good?`} className="danger" icon="trash">Delete</ActionButton>}
            </div>
          </article>
        );
      })}</div>
      <Pager path="/admin/enquiries" query={{ show }} current={current} total={total} />
    </>
  );
}

async function Seo() {
  const pages = checkEntries(await listAll(), { sitePaths: sitePages });
  const needsFix = (page) => page.problems.some((p) => p.level === 'fix');
  const rank = (page) => (needsFix(page) ? 0 : page.problems.length ? 1 : 2);
  const sorted = pages.sort((a, b) => rank(a) - rank(b));
  const good = sorted.filter((page) => !page.problems.length);
  const open = sorted.filter((page) => page.problems.length);
  const fixes = open.filter(needsFix).length;
  return (
    <>
      <Head title="SEO check" text="Titles, addresses, the sitemap and business data for Google are made for you. This list shows what only you can improve." />
      <ul className="figures">
        <li className={fixes ? 'attention' : undefined}><strong>{fixes}</strong> To fix</li>
        <li><strong>{open.length - fixes}</strong> With tips</li>
        <li><strong>{good.length}</strong> Without problems</li>
      </ul>
      {open.length > 0 && (
        <section className="card flush"><ul className="seo">{open.map((page) => (
          <li key={`${page.type}-${page.id}`}>
            <div><h2>{page.title}</h2><ul>{page.problems.map((p) => <li key={p.message}><span className={p.level === 'fix' ? 'pill bad' : 'pill'}>{p.level === 'fix' ? 'Fix' : 'Tip'}</span><span>{p.message}</span></li>)}</ul></div>
            <a className="button" href={`/admin/content/${page.type}/${page.id}`} aria-label={`Edit ${page.title}`}>Edit</a>
          </li>
        ))}</ul></section>
      )}
      {good.length > 0 && <details className="card"><summary>{plural(good.length, 'page has', 'pages have')} no problems</summary><ul>{good.map((page) => <li key={`${page.type}-${page.id}`}>{page.title}</li>)}</ul></details>}
    </>
  );
}

async function Settings() {
  return (
    <>
      <Head title="Settings" text="Changes appear on the website as soon as you save." />
      <section className="card split">
        <h2>Email alerts</h2>
        <p className="split-text">An email for every new enquiry.</p>
        <div>{mailConfigured() ? <ActionButton method="POST" path="admin/test-email" busy="Sending…" done="Sent to {to}. Check the inbox and spam folder." icon="mail">Send me a test email</ActionButton>
          : <p><span className="pill wait">Off</span> Add <code>SMTP_HOST</code>, <code>SMTP_USER</code> and <code>SMTP_PASSWORD</code> in your hosting settings, then restart the app.</p>}</div>
      </section>
      <SettingsForm groups={SETTINGS} values={await getBusiness()} />
    </>
  );
}

async function People({ user }) {
  const users = await listUsers();
  return (
    <>
      <Head title="People" text="Everyone who can sign in here. Give each person their own login." />
      <section className="card flush"><table>
        <thead><tr><th>Email</th><th>May do</th><th>Two-step login</th><th><span className="unseen">Remove</span></th></tr></thead>
        <tbody>{users.map((person) => (
          <tr key={person.id}><td><strong>{person.email}</strong>{person.id === user.id && ' (you)'}</td><td>{person.role === 'owner' ? 'Owner' : 'Editor'}</td><td data-label="Two-step login">{person.twoStep ? <span className="pill good">On</span> : <span className="pill">Off</span>}</td>
            <td className="end">{person.id !== user.id && <ActionButton method="DELETE" path={`admin/users/${person.id}`} confirm="Remove this person? They are signed out at once." className="danger small">Remove</ActionButton>}</td></tr>
        ))}</tbody>
      </table></section>
      <AddPersonForm minPassword={MIN_PASSWORD} />
    </>
  );
}

function Account({ user }) {
  return (
    <>
      <Head title="My account" text={`You are signed in as ${user.email}.`} />
      <TwoStepForm on={user.twoStep} />
      <PasswordForm minPassword={MIN_PASSWORD} />
    </>
  );
}

async function Backup() {
  const [{ lastBackup }, copies] = await Promise.all([readSettings(), listAutoBackups()]);
  return (
    <>
      <Head title="Backup" text={lastBackup ? `Last download: ${when(lastBackup)}.` : 'You have not downloaded a backup yet.'} />
      <section className="card">
        <h2>Download everything</h2>
        <p>One ZIP file with all your content, pictures, settings and enquiries. Keep it somewhere other than this website, and keep it private: it contains your customers’ phone numbers.</p>
        <a className="button primary" href="/api/admin/backup" download><Icon name="download" />Download a backup</a>
      </section>
      <section className="card">
        <h2>Automatic copies</h2>
        <p>The website keeps one copy a day for 14 days, without pictures. They help after a mistake, but they are stored on the same hosting account, so please also download backups.</p>
        {copies.length === 0 ? <p className="quiet">The first copy is made within an hour of the next visit.</p> : (
          <ul className="rows">{copies.map((name) => (
            <li key={name}><div><strong>{name.slice(5, 15)}</strong></div><a className="button small" href={`/api/admin/backups/${name}`} download>Download</a>
              <ActionButton method="POST" path={`admin/backups/${name}/restore`} body={{}} confirm="Go back to this copy? It replaces all content, settings and enquiries." done="Restored." className="small">Restore</ActionButton></li>
          ))}</ul>
        )}
      </section>
      <section className="card">
        <h2>Restore from a file</h2>
        <p>Puts everything back as it was in the backup. Your login does not change.</p>
        <RestoreForm />
      </section>
    </>
  );
}

const sections = { enquiries: Enquiries, pictures: Pictures, seo: Seo, account: Account };
const ownerSections = { settings: Settings, people: People, backup: Backup };

function pick([section, name, id], props) {
  if (!section) return <Dashboard {...props} />;
  const type = section === 'content' && getType(name);
  if (type) return id ? <ContentEdit type={type} id={id} /> : <ContentList type={type} {...props} />;
  const allowed = props.user.role === 'owner' ? { ...sections, ...ownerSections } : sections;
  const Section = Object.hasOwn(allowed, section) && !name && allowed[section];
  return Section ? <Section {...props} /> : notFound();
}

function Forgot() {
  return (
    <Gate title="Set a new password">
      <ol>
        <li>In your hosting panel, add an environment variable <code>RESET_CODE</code> with a word of {RESET_CODE_LENGTH} or more characters. Then restart the app.</li>
        <li>Fill in the form. This also turns two-step login off for the account.</li>
        <li>Remove <code>RESET_CODE</code> again.</li>
      </ol>
      <ResetForm minPassword={MIN_PASSWORD} />
      <p className="center"><a href="/admin">Back to sign in</a></p>
    </Gate>
  );
}

export default async function Admin({ path, query }) {
  const user = await currentUser();
  if (!user && path[0] === 'forgot') return <Forgot />;
  if (!user) {
    return (
      <Gate title="Sign in" text="Manage your website, pictures and enquiries.">
        {(await hasOwner()) ? <LoginForm /> : <p>This website has no owner yet. <a href="/setup">Set it up</a>.</p>}
      </Gate>
    );
  }
  const current = `/admin${path.length ? `/${path.slice(0, 2).join('/')}` : ''}`;
  const [business, fresh] = await Promise.all([getBusiness(), countNewEnquiries()]);
  const link = (href, icon, label, count) => (
    <li key={href}><a href={href} aria-current={current === href ? 'page' : undefined}><Icon name={icon} />{label}{count > 0 && <span className="count" aria-label={`${count} new`}>{count}</span>}</a></li>
  );
  const owner = user.role === 'owner';
  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>
      <div className="topbar">
        <button type="button" popoverTarget="menu"><Icon name="menu" />Menu{fresh > 0 && <span className="count" aria-label={`${fresh} new enquiries`}>{fresh}</span>}</button>
        <a href="/admin">{business.name}</a>
      </div>
      {/* On a phone this is a pop-up, which the browser opens and closes. On a computer the style sheet keeps it open. */}
      <div className="sidebar" id="menu" popover="auto">
        <a className="site-name" href="/admin"><span className="monogram" aria-hidden="true">{business.name.trim()[0]?.toUpperCase()}</span><strong>{business.name}</strong></a>
        <nav aria-label="Admin">
          <ul>{link('/admin', 'home', 'Overview')}{link('/admin/enquiries', 'inbox', 'Enquiries', fresh)}</ul>
          <h2>Content</h2>
          <ul>{contentTypes.map((type) => link(`/admin/content/${type.name}`, typeIcon(type.name), type.plural))}{link('/admin/pictures', 'image', 'Pictures')}</ul>
          <h2>Website</h2>
          <ul>{link('/admin/seo', 'search', 'SEO check')}{owner && <>{link('/admin/settings', 'settings', 'Settings')}{link('/admin/people', 'people', 'People')}{link('/admin/backup', 'download', 'Backup')}</>}</ul>
        </nav>
        <ul className="sidebar-end">
          <li><a href="/" target="_blank" rel="noreferrer"><Icon name="open" />View website</a></li>
          {link('/admin/account', 'person', 'My account')}
          <li><ActionButton method="POST" path="logout" goTo="/admin" icon="out">Sign out</ActionButton></li>
        </ul>
      </div>
      <main id="main">{pick(path, { user, query })}</main>
    </div>
  );
}
