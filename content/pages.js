// Pages the owner writes, directly under the domain: "Group trips" becomes /group-trips.
export default {
  name: 'pages',
  singular: 'Page',
  plural: 'Pages',
  path: '/',
  // A page with this address replaces the built-in one. The page file must support it, see app/(site)/about.
  replaces: ['/about'],
  sort: 'title',
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 90, help: 'The page with the address "about" is your About page.' },
    { name: 'summary', label: 'Short summary', type: 'textarea', required: true, maxLength: 220, help: 'One or two sentences. Shown under the title and in Google.' },
    { name: 'image', label: 'Main picture', type: 'image', help: 'The main picture of the About page is also the large picture on the home page.' },
    { name: 'body', label: 'Text', type: 'markdown', required: true },
    { name: 'inMenu', label: 'Show in the menu', type: 'boolean' },
    { name: 'menuLabel', label: 'Name in the menu', type: 'text', maxLength: 24, help: 'Leave empty to use the title.' },
    { name: 'enquiryForm', label: 'Show the enquiry form at the end', type: 'boolean' },
  ],
  jsonLd: (page, { url, description }) => ({ '@type': 'WebPage', name: page.title, description, url }),
};
