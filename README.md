# Vamsam — family tree

Source for https://vamsam-family-tree.netlify.app, recovered from the live site on 22 Dec 2026.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | The whole page: markup and styles |
| `src/app.js` | App logic: sign-in, loading and saving trees, drawing, dialogs |
| `src/i18n.js` | Interface language: `tr()` for app messages, `translatePage()` for the page markup |
| `src/te.js` | Telugu interface text, keyed by the English text it replaces |
| `public/model.js` | Kinship terms (Telugu and English) and tree-editing helpers |
| `public/config.js` | Supabase project URL and public key (safe to publish) |
| `public/_headers` | Security headers Netlify serves with every page |
| `public/te.ttf` | Noto Sans Telugu Regular (SIL Open Font License) |
| `public/heritage.svg` | Hero artwork behind the sign-in screen and tree title |
| `supabase/sharing.sql` | Database functions for sharing by email (run once) |
| `test/smoke.mjs` | Headless-browser test against a simulated backend |

## Build and deploy

```
npm install
npm run build        # output goes to dist/
```

Deploy by dragging `dist/` onto the site's Deploys page in Netlify, or connect the
site to a Git repository: `netlify.toml` already tells Netlify how to build.

## Backend (Supabase project "Vamsam")

- Table `family_trees`: `id, title, body { me, people[] }, owner_id, editors[], viewers[], revision`
- Storage bucket `vamsam-portraits`: `<treeId>/<userId>_<uuid>.jpg`
- Trigger `check_tree_update`: revision must rise by 1, one role per person, only the owner changes access.
- Email confirmation is off; Site URL is the Netlify address.

## What changed after recovery

- **Sign-in:** plain-language error messages, buttons disabled while a request runs, and an
  "account already exists" message instead of a false success.
- **Account menu:** the header has a "My account" menu showing the signed-in email, with
  Refresh trees, Download and Import family file, Copy my ID and Sign out.
- **Welcome page:** "Explore a sample tree" (a made-up family, read-only, nothing saved) and a
  three-step "Getting started" guide, also shown to signed-in people who have no tree yet.
- **Sharing by email:** the Share dialog takes a relative's email. This needs
  `supabase/sharing.sql` run once in the Supabase SQL editor. Until then the dialog
  automatically falls back to sharing by account ID.
- **How are we related?** Pick any two people to see the term in each direction and the path.
- **Birthdays this month** shown under the tree title.
- **Inti peru and native village** as optional profile fields; search matches them.
- **WhatsApp invite** link in the Share dialog.
- **Date of passing, life events and stories** on each profile, saved inside the tree. People
  who have passed are shown muted on the tree and listed under "Remembering this month".
- **Family timeline:** every dated birth, event and passing in order (More menu).
- **Print tree:** the whole tree on one landscape page (More menu, or the browser's Print).
- **Kids' quiz:** "what do you call this relative?" using the family's own people (More menu).
- **Find duplicates:** people with the same name and compatible birth dates (More menu).
- `te.ttf` is the same font and version from the Noto repository, not the identical file.

## Sharing by email: how it works

`supabase/sharing.sql` adds two functions and changes nothing else:

- `tree_share_by_email(tree, email, role)`: owner only. Looks the email up among existing
  accounts and adds that account as viewer or editor. Returns `no_account` if nobody has
  signed up with that email yet, so the relative must create their account first.
- `tree_access_list(tree)`: owner only. Lists who has access, with emails.

Email confirmation is currently off in this project, so an email address is not proof of
who owns the account. Turn "Confirm email" back on (with a custom SMTP provider) if that matters.

## Test

```
npm test
```
Builds the site and drives it in headless Chrome against a simulated backend, once in English
and once in Telugu. The journey covers the welcome page, sample tree, timeline, quiz, printing
to PDF, sign-up and sign-in errors, account menu, member dialog, profile extras, duplicates,
sharing by email with the account-ID fallback, and file import. Each run ends with a list of
checks and exits with an error if any fails. The Telugu run also scans every screen it visits
for text left in English. Set `CHROME=/path/to/chrome` if Chrome is not at
/usr/bin/google-chrome, `SHOTS=some-folder` to save screenshots, `VERBOSE=1` to print what was read
from the page.

## Languages

English is the source text. `src/te.js` maps each English string to Telugu; a string with no
entry stays in English. In `app.js`, wrap anything shown to the user in `tr(...)` and pass
names and numbers as values (``tr(`Remove {0} from this tree?`, name)``) so word order can
differ between languages. Text written in `index.html` is translated when the page loads.
The choice is kept in the browser (`localStorage.vamsamLang`). Relationship words are always
shown in Telugu with the English meaning underneath, in both languages.

The Telugu text was machine-drafted and has not been reviewed by a fluent speaker.
