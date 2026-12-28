# Installing the new website on GoDaddy

This folder holds the complete new website for the New York Center for Spinal Disorders, ready to replace the current site at https://nyspinaldisorders.com. It's written for whoever manages the practice's GoDaddy hosting account.

The website is a set of ready-made files: HTML pages, images, styles and scripts. It needs no database, no PHP and no server software. Installing it means copying the files into the hosting account's web folder (`public_html`), the same way the current site was installed.

Allow about an hour, including the backup and the checks.

## What's in this folder

| Item | What it is |
|---|---|
| `site/` | The website: every file that goes into `public_html`, including the hidden `.htaccess` file. |
| `site.zip` | The same files as `site/`, zipped, for uploading through GoDaddy's cPanel File Manager. |
| `INSTALL.pdf` | This guide. |
| `PROJECT_REPORT.pdf` | The project report: what was built and why, the performance results and the accessibility results. |
| `INSTALL.md`, `PROJECT_REPORT.md` | The same two documents as plain text (Markdown), for developers. |
| `ACCESSIBILITY_SCAN.txt` | The automated accessibility scan of these exact files. |
| `BUILD_INFO.txt` | When the files were built, from which version of the code, and which checks they passed. |

## Before you start

1. **Check the type of hosting.** These steps assume GoDaddy's Linux hosting with cPanel, which uses the Apache web server. The current site's responses show that kind of hosting, so this should be the case. If the account is Windows hosting (Plesk), stop and contact the developer: the `.htaccess` file won't work there.
2. **Confirm the 23 old addresses** listed at the end of this guide. Until they're confirmed, visitors following those old links or search results will see the "page not found" page. The developer turns on the confirmed ones and sends an updated package.
3. **Choose `www` or no `www`.** The package sends `www.nyspinaldisorders.com` to `nyspinaldisorders.com`, which is the address search engines will be given. If the practice prefers `www`, tell the developer before installing; it's a small change.
4. **Know the content date.** The site shows the content that was published in Storyblok (the editing system) on the date in `BUILD_INFO.txt`. If anything has been edited since, ask the developer for a new package.
5. **Optional: test on a subdomain first,** for example `new.nyspinaldisorders.com`. Create it in cPanel, install into its folder with the same steps, and check it. Remove that copy once the main site is live, so it doesn't compete with the real site in search results.

## Step 1: Back up the current site

1. Sign in to GoDaddy, open the hosting account and click **cPanel Admin**.
2. Open **File Manager** and go to `public_html`.
3. Click **Settings** (top right), tick **Show Hidden Files (dotfiles)** and save. You should now see a file called `.htaccess`.
4. Click **Select All**, then **Compress**, choose **Zip Archive**, and name it `old-site-backup.zip`.
5. Select the new zip, click **Download** and keep it somewhere safe. This is how you undo the change if needed.

## Step 2: Look at the current `.htaccess` file

The new site's `.htaccess` file replaces the current one. It handles HTTPS, the redirects from old addresses, the "page not found" page and security settings.

Before replacing it, right-click the current `.htaccess` and choose **View**.
- **Lines added by GoDaddy or cPanel,** for example a block starting with `# php -- BEGIN cPanel-generated handler`: copy them, and after Step 3 paste them at the end of the new `.htaccess`.
- **Lines about the old site,** for example `RewriteRule . /index.html`: leave them out. They would stop the new "page not found" page from working.
- **If you're unsure,** send the file's contents to the developer before going further. It contains no passwords.

## Step 3: Upload the new files

### With cPanel File Manager (easiest)
1. In `public_html`, click **Upload** and upload `site.zip`.
2. Back in `public_html`, right-click `site.zip` and choose **Extract**, with `/public_html` as the destination. Files with the same names as the new ones, such as `index.html` and `.htaccess`, are replaced. Other files are left alone.
3. Delete `site.zip` from `public_html`. Keep your own copy.
4. Right-click `.htaccess` and choose **View**. Its first line should read `# Apache config for the static export (GoDaddy).` If it doesn't, the old file wasn't replaced. Upload `site/.htaccess` on its own.
5. If you copied lines in Step 2, choose **Edit** and paste them at the end of the file.

### With an FTP or SFTP program (for example FileZilla)
1. Turn on hidden files (FileZilla: **Server** menu → **Force showing hidden files**).
2. Upload everything **inside** the `site/` folder, not the folder itself, into `public_html`, and choose **Overwrite** when asked.
3. Check that `.htaccess` arrived, as in step 4 above.

**Don't delete anything you don't recognise.** Folders such as `.well-known` (security certificates) and `cgi-bin` belong to the hosting account, not to the website. The old site's leftover files, such as the `static` folder and `asset-manifest.json`, do no harm. Once the new site has worked for a few weeks, you can delete those two.

## Step 4: Clear the Sucuri cache

The site sits behind GoDaddy's Website Security firewall (Sucuri), which keeps copies of pages to speed them up. Until that copy is cleared, some visitors see the old site.

In GoDaddy, open **Website Security**, go to the firewall settings for nyspinaldisorders.com, and use **Clear cache**. The exact wording may vary slightly.

## Step 5: Check that it works

Use a private browser window (to skip your browser's own cache) and try each of these:

| Visit | You should see |
|---|---|
| https://nyspinaldisorders.com/ | The new home page |
| https://www.nyspinaldisorders.com/ | The address changes to https://nyspinaldisorders.com/ |
| http://nyspinaldisorders.com/ | The address changes to https:// |
| https://nyspinaldisorders.com/contact | The address gains a final slash (`/contact/`), and the Contact page shows both office maps |
| https://nyspinaldisorders.com/spinal-cord-compression | An old address: it moves to `/conditions/spinal-cord-compression/` |
| https://nyspinaldisorders.com/this-does-not-exist/ | The site's "page not found" page |
| https://nyspinaldisorders.com/robots.txt | A line `Allow: /` and a `Sitemap:` line |
| https://nyspinaldisorders.com/sitemap.xml | A list of the site's pages (the count is in `BUILD_INFO.txt`) |
| https://nyspinaldisorders.com/nathaniel-tindel-md/ | The interview video plays when clicked |

For a technical check of the status codes and security headers, run this in a terminal:
```
curl -I https://nyspinaldisorders.com/this-does-not-exist/
```
The first line should show `404`, and the list should include `strict-transport-security` and `x-content-type-options: nosniff`.

**Expected console messages.** If you open the browser's developer console, you may see "Report Only" messages that mention `img1.wsimg.com`. GoDaddy adds its own monitoring script to every page it hosts, and the site's security policy reports it without blocking anything. They're harmless. To remove the script, ask GoDaddy hosting support to switch it off; the project report recommends this.

## Step 6: Tell Google

1. Open [Google Search Console](https://search.google.com/search-console) for nyspinaldisorders.com. If the practice hasn't set it up yet, add the domain and follow Google's verification steps.
2. Under **Sitemaps**, submit `https://nyspinaldisorders.com/sitemap.xml`.
3. For two weeks, check **Pages** for addresses Google can't find, and send them to the developer.
4. After about a month, **Core Web Vitals** shows the speed real visitors experience. The test results in the project report are lab measurements.

## If something goes wrong: undo

1. In File Manager, upload `old-site-backup.zip` to `public_html` and extract it. This restores the old site and its `.htaccess`.
2. Clear the Sucuri cache again.

The new site's extra files (such as the `_next` folder) can stay until the next attempt. Nothing links to them.

## Keeping the site up to date after launch

This package is a snapshot. Changes made in Storyblok afterwards reach the live site in one of two ways:
- **Automatically (recommended).** The project's code repository on GitHub already builds and tests the site. It can also upload it to GoDaddy and clear the Sucuri cache a few minutes after each publish. That needs the hosting account's SFTP login and, optionally, a Sucuri API key. **The practice enters these directly as encrypted secrets in GitHub, never by email or chat;** the developer explains where.
- **By hand.** Ask the developer for a new package and repeat Steps 1–5.

## What this website doesn't include

- **Online forms or booking.** No page sends visitor data anywhere; patients call or email. (The current site's appointment page is blank; the appendix proposes sending its address to Contact.) If online booking is wanted, use a scheduling service that will sign a HIPAA business associate agreement, embedded in the site.
- **Analytics or tracking.** None is installed. Because this is a healthcare site, choose any tracking tool with health-privacy rules in mind, and check with counsel.
- **Spanish pages.** The site is in English only.

## Appendix: 23 old addresses to confirm

These old addresses were matched to new pages by hand. For each, confirm the new page is the right one or name the right one. Until a row is confirmed, that old address shows "page not found".

| Old address (nyspinaldisorders.com…) | Goes to |
|---|---|
| `/meet-dr-tindel` | `/nathaniel-tindel-md/` |
| `/about-our-practice` | `/about/` |
| `/ive-got-your-back` | `/got-your-back/` |
| `/conditions-library` | `/all-conditions/` |
| `/procedures-library` | `/all-procedures/` |
| `/insurance-and-forms` | `/insurance-forms/` |
| `/appointment` | `/contact/` (there's no booking page) |
| `/section1557-statement` | `/section-1557/` |
| `/failed-back-surgery-syndrome` | `/conditions/fbss/` |
| `/cauda-equina-syndrome` | `/conditions/cauda-equina/` |
| `/scheuermann-disease` | `/conditions/scheuermann-s-disease/` |
| `/cervicalgia-neck-pain` | `/conditions/cervicalgia/` |
| `/herniated-discs` | `/conditions/herniated-disc/` |
| `/anterior-cervical-discectomy-and-fusion-acdf` | `/procedures/acdf/` |
| `/posterior-lumbar-fusion-plif-tlif` | `/procedures/posterior-lumbar-fusion/` |
| `/anterior-lumbar-interbody-fusion-alif` | `/procedures/alif/` |
| `/extreme-lateral-interbody-fusion-xlif` | `/procedures/extreme-lateral-interbody-fusion/` |
| `/oblique-lumbar-interbody-fusion-olif` | `/procedures/oblique-lumbar-interbody-fusion/` |
| `/sacroiliac-si-joint-fusion` | `/procedures/sacroiliac-joint-fusion/` |
| `/spinal-cord-stimulator-permanent-implantation` | `/procedures/spinal-cord-stimulator/` |
| `/minimally-invasive-spine-fusion-mis-fusion` | `/procedures/minimally-invasive-spine-fusion/` |
| `/prp-therapy` | `/procedures/platelet-rich-plasma-therapy/` |
| `/weight-loss-back-pain` | `/procedures/weight-loss-programs-for-back-pain/` |

The other 49 moved addresses already redirect automatically, and 13 addresses are unchanged.
