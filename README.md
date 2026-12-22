# Български · Bulgarian Handbook

A free Bulgarian course for English speakers, in one web page.

**Live:** https://bulgarian-handbook.netlify.app/

![Bulgarian Handbook: the Б app icon and the word Български above the course features](og-image.png)

## What it is

A self-contained course that takes you from reading Cyrillic letter by letter to real conversation and
C2-level reading. It was written by a native Bulgarian speaker for English speakers, and every word has its
pronunciation in a simple English respelling (for example *dob-RE dosh-LA*).

## Features

- **Course path:** 17 modules and 165 lessons, from the alphabet to C2, including 10 dialogues
- **Bulgaria through time:** 17 short history chapters with a timeline, a quiz, simple Bulgarian texts and everyday words. It is separate from the course and does not change level progress
- **Places to visit:** 17 historic sites with their story, a link to the history chapter, phrases to use there and a "been there" tick
- **Travel phrases:** trains, hotels, restaurants, wineries and museums
- **Short stories:** four graded stories with sound, respelling and hidden English
- **Alphabet trainer:** all 30 letters with sounds and example words, plus a letter quiz
- **Practice:** quizzes, flashcards and a sentence builder
- **Spaced-repetition review:** words come back just before you would forget them
- **Daily challenge:** about 10 to 15 minutes a day
- **Progress and level checks:** streaks, XP and a check for each level
- **Phrasebook:** about 2,000 words and phrases, searchable
- **Guide, settings and dark mode**, and spoken Bulgarian through your device's own voices
- **Works offline and installs** as an app (Add to Home Screen) after the first visit

## Privacy

- No account, no sign-up, no cookies, no analytics and no ads. It loads nothing from other sites: its only requests go to this site itself (the page, its icons and the offline copy).
- Your progress is saved **only in this browser on this device** (localStorage, with a second copy in IndexedDB).
  Clearing the browser's site data deletes it, and other devices and browsers do not see it.
- To move your progress, open **Progress → Saving & backup**, save a backup file or copy the backup code,
  then open it on the other device.
- Spoken Bulgarian uses the speech voices on your device. Some voices are online voices, so your browser or
  operating system may send the text to its own speech service.

## Run it locally

It is one file, so there is nothing to install or build:

```sh
git clone https://github.com/todor147/bulgarian-handbook.git
cd bulgarian-handbook
python -m http.server 8000        # or: npx serve .
# then open http://localhost:8000/
```

Opening `index.html` straight from disk works too. Progress is stored per address, so `localhost`,
a file on disk and the live site each keep their own, separate progress.

## Editing the app

The live site sends a strict Content-Security-Policy (in `netlify.toml`) that allows only the exact inline
`<script>` and `<style>` of `index.html`, identified by their SHA-256 hashes. After **any** change inside
`<script>` or `<style>`:

```sh
node tools/csp-hashes.mjs         # prints OK, or FIX with the new hash to paste into netlify.toml
```

Commit `index.html` and `netlify.toml` together and check the Netlify Deploy Preview before merging.
If a hash is wrong, the page stays on "Loading…".

Changes outside `<script>` and `<style>` (for example the `<head>` tags) need no new hash.

**Do not rename** these, or existing learners lose their saved progress: the localStorage key
`bgHandbook.v1`, the IndexedDB database `bgHandbook` (version 1, store `kv`, key `state`) and the
backup-code prefix `BGH1:`. New fields are fine; existing fields keep
their names and types. (Older builds also kept a copy of progress in `window.name` with the prefix `BGH:`;
the app now only clears it, because other sites opened in the same tab can read `window.name`.)

**Changing a lesson's Bulgarian text** gives that item a new id (ids are a hash of the Bulgarian). Before committing,
compare the old and new file and add every removed id to `ID_MOVES` in `index.html` so learners keep their review history.
Changes to the respelling, English, tags or notes keep the id.

Side tracks (`SIDE`: module 18 history, 19 travel, 20 stories) are kept out of levels, level checks, the daily word list and "course complete" by `isCore()`. Use `isCore()` in any new count.

"Been there" ticks are saved in the existing `lessons` record as `place.<id>`, so backups and older cached copies keep them. Do not rename a place id. Phrases on a place page have ids like `place.<id>.<hash>` and follow the same rule as lesson items.

**Icons:** edit `icons/icon.svg`, then run `node tools/make-icons.cjs <path to sharp>` (see the comment at the top of the
script). **Offline cache:** `sw.js` needs a new `VERSION` date only when `sw.js` itself changes.

## Deployment

Netlify deploys every push to `main` (no build command, publish directory = repository root).
Headers, including the security policy, are in `netlify.toml`.

## Credits

Made by [Todor Aleksandrov](https://todors-portfolio.netlify.app/)
([LinkedIn](https://www.linkedin.com/in/todoraleksandrov/), [GitHub](https://github.com/todor147)).
Plain HTML, CSS and JavaScript. Emoji are drawn by your system's emoji font and voices come from your device.

## Licence

Two licences apply (full text in [LICENSE](LICENSE)):

- **Code: MIT.** The app shell, CSS, JavaScript logic, `sw.js`, `manifest.webmanifest`, `netlify.toml` and `tools/`.
- **Course content: © 2026 Todor Aleksandrov, all rights reserved.** The lessons, vocabulary and phrase lists,
  translations and respellings, dialogues, exercises, tips, and the app's icons and social image, including
  where they appear inside `index.html`. You can learn from the live site and read the source, but please do not copy,
  republish or adapt the content without permission. If you fork the code, please do not use the name "Bulgarian
  Handbook" or the Б icon in a way that suggests your fork is this app.
