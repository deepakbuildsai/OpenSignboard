# Contributing

Thank you for helping small businesses get online.

1. Open an issue first for anything larger than a small fix, so nobody works in vain.
2. `npm install`, then `npm run dev`.
3. Before a pull request, run `npm run build && npm test`.

What helps most: examples for new kinds of business (copy a folder in `examples/`), tested guides for other hosts, better Hindi and Marathi texts, and reports from real launches. Commands and limits are in [docs/DEVELOPERS.md](docs/DEVELOPERS.md).

Some rules:

- The owner is not a programmer. Every message in the admin says what happened and what to do next, in plain words.
- New dependencies need a good reason. Low-cost hosting has little memory, and every package can break.
- SQL must work on SQLite, MariaDB and MySQL. To test with MySQL, set `TEST_DATABASE_URL` to a test server, for example `mysql://root:test@127.0.0.1:3306`. Each test file creates and deletes its own database, so the account needs that right.
- Pictures, fonts and texts must be your own or have a licence that allows sharing. Never copy a client's website.

Found a security problem? Please do not open an issue. See [SECURITY.md](SECURITY.md).

## New versions of bundled tools

The start files pin Node.js (`setup/unix.sh`, `setup/windows.ps1`), and the deploy command pins Hostinger's tool (`scripts/lib/hostinger.js`). When you raise a version, copy the checksums from the publisher's own page, not from a third party. The tests use `tests/fake-hostinger.mjs`, so they never touch a real account. Be careful with the real tool: most of its commands open the browser to sign in when nobody is signed in.
