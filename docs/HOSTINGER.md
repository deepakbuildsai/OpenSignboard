# Put your website on Hostinger

You need a Hostinger plan that supports **Node.js web apps**, and this project on your computer. A domain can come later: Hostinger gives you a temporary address for a first test. Plans and prices change, so check [Hostinger's page](https://www.hostinger.com/web-apps-hosting). The first price is usually for several years paid at once, and the renewal costs more.

## The easy way: one command

Choose **Put it on the internet** in the start menu, or run:

```bash
npm run deploy
```

1. The first time, it downloads Hostinger's official tool into this folder and opens your browser. Sign in and allow access.
2. It asks before it creates anything. Your other websites are not touched.
3. It checks and uploads your website, adds the settings, and creates the MySQL database. The build takes some minutes.
4. Your browser opens the setup page. Choose your password.

Run it again to update the website. Content, pictures and settings stay. GitHub is not needed.

You put the website online by hand before? Connect it once, with your address:

```bash
npm run deploy -- --site your-address.hostingersite.com
```

This computer stays signed in to Hostinger. On a shared computer, sign out afterwards: `.tools/hostinger-11.2.0/hostinger auth logout`

Next: [your own domain](#from-the-temporary-address-to-your-own-domain) and [email alerts](#2-add-the-settings).

## By hand

The same result, if the command does not work for you.

### 0. Prepare

In the project folder, run:

```bash
npm run launch
```

It asks for your web address (press Enter if you will use a temporary one), tests everything, and creates two files in the `launch` folder:

- `website.zip`: the website to upload
- `hosting-settings.env`: the settings to import. Keep this file private

It also shows your **setup code**. You need it in step 4.

### 1. Create the website

1. In hPanel, open **Websites > Add website > I need a new site > Web app**.
2. Choose your domain, or click **Continue with temporary domain**. You get an address that ends in `hostingersite.com`.
3. Choose **Upload your files** and select `website.zip`. Or choose **Import your Git repository** if the project is in your GitHub account; every push then updates the website.
4. Settings: Next.js, Node.js **22**, build command `npm run build`, output folder `.next`.

Do not press Deploy on a website you want to keep: a deploy replaces its files.

### 2. Add the settings

Under **environment variables**, choose **Import .env** and select `hosting-settings.env`. Then type the password of your mailbox as `SMTP_PASSWORD`. These are the settings:

| Name | Example | Why |
|---|---|---|
| `SITE_URL` | `https://www.example.com` | the address Google should use. Leave it out on a temporary address |
| `DATA_DIR` | `~/example-data` | where your pictures live |
| `SETUP_CODE` | made by `npm run launch` | protects the setup page |
| `SMTP_HOST` | `smtp.hostinger.com` | sends you new enquiries by email |
| `SMTP_PORT` | `465` | |
| `SMTP_USER` | `hello@example.com` | your mailbox |
| `SMTP_PASSWORD` | the password of the mailbox | |

> **`DATA_DIR` matters most.** Hostinger replaces the app folder on every deploy, and pictures inside it would be lost. The site refuses to start with an unsafe folder. If you have several websites on one account, give each its own folder.

### 3. Deploy and connect the database

1. Press **Deploy** and wait for the build.
2. Open **Websites > Manage site > Databases**. On the **Hostinger MySQL** card click **Create**, save the password, and click **Add to app**. Hostinger adds `DATABASE_URL` for you. Then restart the app: the menu (⋮) next to **Redeploy** > **Restart**. If you add it by hand, use `127.0.0.1` as the host, not `localhost`.
3. Open `https://your-address/api/health`. It must say `"databaseKind":"mysql"`. If it says `sqlite`, restart the app and look again. Do not continue before this is right, or your content ends up in the wrong database.

### 4. Set up

1. Open `https://your-address/setup` straight away. Enter your setup code, business details and a password.
2. You are now in the admin. The overview lists what is left to do.

### 5. Check it

On your computer, run:

```bash
npm run doctor -- https://your-domain
```

Then test the most important thing once: upload a picture, press **Redeploy** in hPanel, and check that the picture is still there.

## From the temporary address to your own domain

On a temporary address the website is hidden from Google, so your test never competes with your real website.

1. In the admin, download a backup.
2. In hPanel, open **Websites**, then the menu (⋮) of the website, then **Connect domain**.
3. Add `SITE_URL` with your new address, for example `https://www.example.com`, and restart the app. Leave `DATA_DIR` as it is: your pictures are in that folder.
4. Run the doctor with the new address.

## Update the website later

1. In the admin, download a backup.
2. Run `npm run deploy`. Or by hand: run `npm run launch` again and upload the new `website.zip` to the **same** website.
3. Run the doctor again.

Content, pictures and settings stay. The database updates itself.

## If something goes wrong

| What you see | What to do |
|---|---|
| "Something went wrong" or error 500 | Open `/api/health` on your site. It says if the database or the picture folder is the problem |
| `Access denied for user …@'::1'` in the logs | Use `127.0.0.1` instead of `localhost` as the database host |
| You forgot your password or lost your phone | Open `/admin/forgot` and follow the steps |
| Setup says to add a `SETUP_CODE` | Add the setting, then restart the app |
| Changed settings have no effect | Restart the app |
| No emails arrive | Admin > Settings > Send me a test email. It shows the reason. Look in the spam folder too |
| Google shows the wrong address | Check `SITE_URL` |

## Other hosts

Any host with Node.js 22.13 or newer works: run `npm ci`, `npm run build`, `npm start`. Use MySQL or MariaDB, or leave the database settings out to use a SQLite file inside `DATA_DIR`. `DATA_DIR` must be on a disk that survives restarts, so services that run only short functions are not suitable.
