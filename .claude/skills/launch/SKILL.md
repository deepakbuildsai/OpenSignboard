---
name: launch
description: Put the website online for the first time, or publish an update. Covers Hostinger in detail and any host with Node.js 22. Use for "put my website online", "deploy", "publish" and "update the live site".
---

# Launch

Ask before every step that costs money, changes a live website or changes DNS. The user buys the hosting and signs in themselves. Never ask for a password in the chat.

## Hostinger

GitHub is not needed. One command does the upload, the settings and the database.

1. Check that the user has a Hostinger plan with a free website place. Plans: https://www.hostinger.com/web-apps-hosting
2. Tell the user what will happen: a new website with a free temporary address, or an update of the website this folder belongs to. Show the plan with `npm run deploy -- --dry-run`. If nobody is signed in, it stops and says so.
3. Wait for a clear yes to that exact website. Then run `npm run deploy -- --yes --message "what changed"`. If nobody is signed in, the browser opens first, so tell the user before. The build at Hostinger takes minutes, so allow at least 15 minutes for the command.
   - Several plans: the command lists them. Ask the user, then add `--order <number>`.
   - The site was put online by hand earlier: add `--site <address>` once.
   - It refuses every website that is not OpenSignboard. Do not work around this: a deploy erases the files of the target.
4. First launch: the user opens the printed setup address and chooses a password. Do not do this for them.
5. If the build fails, read the log it prints, fix the cause, and run it again. It continues with the same website.

Without the command, for example when Hostinger's tool cannot run, use `npm run launch` and follow `docs/HOSTINGER.md` with the user.

## After every deploy

1. The command runs the doctor after an update. After a first launch, run `npm run doctor -- https://their-address` once the setup is done.
2. First launch only: ask the user to upload a picture, run the deploy again, and check that the picture is still there. This proves that `DATA_DIR` is right.
3. Send a test enquiry from the public site. Check Admin > Enquiries.
4. Remind the user to:
   - replace the example content
   - turn on two-step login (Admin > My account) and download a backup
   - add their domain and the mailbox settings: `docs/HOSTINGER.md`
   - connect Google Search Console once the real domain works

## Settings

The deploy command writes `DATA_DIR` and `SETUP_CODE`, and Hostinger adds the database settings. To add `SITE_URL` or the `SMTP_` settings later, the user types them in hPanel. Do not use a tool that replaces all settings: it deletes every setting you do not send, and saved values cannot be read back.

`DATA_DIR` must stay outside the app folder and must never change on a live website. A new folder looks like all pictures are gone.

## Other hosts

Any host with Node.js 22.13 or newer and a permanent disk: `npm run launch`, then `npm ci`, `npm run build`, `npm start` there. Use MySQL or MariaDB, or no database settings for SQLite inside `DATA_DIR`.
