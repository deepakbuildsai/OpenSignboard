// Shows the entries of any kind of content. How they look is written in "show" in the file in content/:
//   look: 'cards' (pictures), 'people' (square pictures), 'boards' (places on a sign), 'prices' (a list with prices)
import { config, formatDate, getType, Markdown, money, Picture } from '../core/site.jsx';

export const titleOf = (item) => item[getType(item.type).titleField];
/** Puts the title of an entry into a text such as 'I am interested in "{title}".' */
export const fill = (text, title) => text?.replaceAll('{title}', title);

/** The value of a field, ready to show. Empty values give "" or the `empty` text of the field. */
export function valueOf(field, item) {
  const value = item[field.name];
  if (value === null || value === undefined || value === '' || value === false) return field.empty || '';
  if (field.money && value === 0) return 'Free';
  if (field.money) return field.from ? `From ${money(value)}` : money(value);
  if (field.unit) return `${value} ${field.unit[value === 1 ? 0 : 1]}`;
  if (field.type === 'date') return formatDate(value);
  if (field.type === 'relation') return value.url ? <a href={value.url}>{titleOf(value)}</a> : titleOf(value);
  return value;
}

/** Fields of one entry as a list of facts. `short` uses the shorter labels, for cards. */
export function Facts({ item, names = [], short = false }) {
  const { fields } = getType(item.type);
  const facts = names.map((name) => fields.find((field) => field.name === name)).map((field) => [short ? field.short || field.label : field.label, valueOf(field, item)]).filter(([, value]) => value);
  if (!facts.length) return null;
  return <dl className={short ? 'facts' : undefined}>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function Card({ item, heading: Heading }) {
  const { show = {} } = getType(item.type);
  const top = <><Picture image={item.image} alt={item.url ? '' : undefined} sizes={show.look === 'people' ? '(min-width: 900px) 25vw, 100vw' : '(min-width: 900px) 33vw, 100vw'} /><Heading className="h3">{titleOf(item)}</Heading></>;
  return (
    <article className="card">
      {item.url ? <a href={item.url}>{top}</a> : top}
      {item.summary && <p>{item.summary}</p>}
      <Facts item={item} names={show.card} short />
    </article>
  );
}

/** A place shown as a railway station board standing in its landscape. */
function Board({ item }) {
  return (
    <a className="place" href={item.url}>
      <Picture image={item.image} alt="" sizes="(min-width: 900px) 50vw, 100vw" />
      <span className="board"><BoardText item={item} /></span>
    </a>
  );
}
export function BoardText({ item, heading: Heading = 'strong' }) {
  const type = getType(item.type);
  const note = type.fields.find((field) => field.name === type.show.note);
  return (
    <>
      {item.localName && <span className="board-local" lang="hi">{item.localName}</span>}
      <Heading>{titleOf(item)}</Heading>
      {note && valueOf(note, item) && <span className="board-note">{note.short || note.label}: {valueOf(note, item)}</span>}
    </>
  );
}

function PriceRow({ item, heading: Heading }) {
  const { fields, show } = getType(item.type);
  const price = fields.find((field) => field.money);
  const tags = (show.tags || []).map((name) => valueOf(fields.find((field) => field.name === name), item)).filter(Boolean);
  return (
    <li>
      <Picture image={item.image} sizes="112px" />
      <div>
        <div className="price-line"><Heading className="h3">{titleOf(item)}</Heading>{price && valueOf(price, item) && <strong>{valueOf(price, item)}</strong>}</div>
        {item.summary && <p>{item.summary}</p>}
        {tags.length > 0 && <p className="tags">{tags.join(', ')}</p>}
      </div>
    </li>
  );
}

/** Entries of one kind, in the look that its file asks for. */
export function Items({ items, heading = 'h3' }) {
  if (!items.length) return null;
  const { show = {} } = getType(items[0].type);
  if (show.look === 'boards') return <div className="place-grid">{items.map((item) => <Board key={item.id} item={item} />)}</div>;
  if (show.look === 'prices') return <ul className="price-list">{items.map((item) => <PriceRow key={item.id} item={item} heading={heading} />)}</ul>;
  return <div className={show.look === 'people' ? 'person-grid' : 'card-grid'}>{items.map((item) => <Card key={item.id} item={item} heading={heading} />)}</div>;
}

/** The same, split under headings when the file has "groupBy", such as the sections of a menu. */
export function GroupedItems({ type, items }) {
  const name = type.show?.groupBy;
  if (!name) return <Items items={items} heading="h2" />;
  const field = type.fields.find((one) => one.name === name);
  return [...field.options, ''].map((option) => [option, items.filter((item) => (item[name] || '') === option)]).filter(([, found]) => found.length).map(([option, found]) => (
    <div className="price-group" key={option}><h2>{option || (items.length === found.length ? type.plural : 'More')}</h2><Items items={found} /></div>
  ));
}

/** Everything the owner wrote about one entry: texts, steps, lists and pictures, in the order of the fields. */
export function Details({ item }) {
  const { fields } = getType(item.type);
  const lists = fields.filter((field) => field.type === 'list' && item[field.name].length);
  const filled = fields.filter((field) => ['markdown', 'items'].includes(field.type) && item[field.name]?.length);
  return (
    <>
      {filled.map((field, position) => (field.type === 'markdown' ? (
        <div key={field.name}>{position > 0 && <h2>{field.label}</h2>}<Markdown text={item[field.name]} /></div>
      ) : (
        <div key={field.name}>
          <h2>{field.label}</h2>
          <ol className="route">
            {item[field.name].map((step, i) => {
              const [title, text] = field.fields.map((sub) => step[sub.name]);
              return <li key={i}><h3>{field.numbered && <span>{field.numbered} {i + 1}</span>} {title}</h3>{text && <p>{text}</p>}</li>;
            })}
          </ol>
        </div>
      )))}
      {lists.length > 0 && <div className="two-lists">{lists.map((field) => <div key={field.name}><h2>{field.label}</h2><ul>{item[field.name].map((line) => <li key={line}>{line}</li>)}</ul></div>)}</div>}
      {fields.filter((field) => field.type === 'images' && item[field.name].length).map((field) => (
        <div className="gallery" key={field.name}>{item[field.name].map((image) => <Picture key={image.id} image={image} sizes="(min-width: 900px) 60vw, 100vw" />)}</div>
      ))}
    </>
  );
}

export function PostRow({ post }) {
  return (
    <article className="post-row">
      <Picture image={post.image} alt="" sizes="220px" />
      <div>
        <h3><a href={post.url}>{post.title}</a></h3>
        <p>{post.summary}</p>
        <p className="quiet">{formatDate(post.publishedAt || post.createdAt)}</p>
      </div>
    </article>
  );
}

/** Texts for this kind of business, from `words` in site.config.js. */
export const { words } = config;
