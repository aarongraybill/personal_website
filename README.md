# Personal website

This is a Quarto website hosted with Firebase Hosting. The recently played
music widget calls Last.fm directly through the pinned `whatsPlaying` Firebase
function. The `albumArt` function serves the images through the site's domain.

## One-time Firebase setup

The Firebase project uses an Artifact Registry cleanup policy for `us-west1`.
Function build artifacts older than seven days are deleted automatically.

This policy is persistent and does not need to run during regular deployments.
To create or update it, run:

```bash
npx firebase-tools@latest functions:artifacts:setpolicy \
  --location us-west1 \
  --days 7
```

## Local preview

Find your key on the [Last.fm API Accounts page](https://www.last.fm/api/accounts)
after signing in. Add it to `functions/.secret.local` as
`LASTFM_API_KEY=your_key_here`. This file is for the local emulator. Git and
Firebase Functions uploads exclude it.

```bash
make preview
```

This installs the function dependencies, renders the website, and starts the
Firebase Hosting and Functions emulators. Quarto continues watching the source
files and re-renders them when they change, while the Hosting emulator serves
the contents of `_site` and routes `/api/whats-playing` and `/api/album-art` to
the local widget functions. Open the Hosting URL printed in the terminal
(normally `http://127.0.0.1:5000`) and refresh it after changes. Press `Ctrl+C`
to stop both the Quarto watcher and Firebase emulators.

After replacing the local key, restart `make preview` and check that
[`/api/whats-playing`](http://127.0.0.1:5000/api/whats-playing) returns a track.

## Fonts

The canonical font files live in `fonts/`; the CV reads them directly from
there. Every font is hash-pinned, and the open-source families are also pinned
to immutable upstream Git commits. To re-download the open fonts and verify all
CV font inputs, run:

```bash
make fonts
```

The CV's Alegreya Sans SC section-heading font is downloaded from an immutable
Google Fonts Git commit and verified by hash along with the other open fonts.

The website's Atkinson Hyperlegible Next files under `assets/` are generated
from the canonical variable webfonts:

```bash
make font-assets
```

This verification-and-copy step runs automatically before every Quarto render.
It does not copy Alegreya Sans SC or Atkinson Hyperlegible Mono because those
fonts are used only in the PDF CV.

## Render and deploy

### Set or rotate the production Last.fm key

Before the first deployment with Last.fm, or whenever the key changes, run this
from the project root to save it in Firebase Secret Manager:

```bash
npx firebase-tools@latest functions:secrets:set LASTFM_API_KEY --project aarongraybill-b91d3
```

At the prompt, paste only the API key value, without the `LASTFM_API_KEY=`
prefix. This creates the secret or adds a new version. If Firebase offers to
redeploy the functions immediately and destroy the old secret version, choose
**No** and use `make deploy` below. The pinned `whatsPlaying` function picks
up the new key on that deployment. Routine deploys can reuse the saved key.

### Deploy the site

Run the complete deployment pipeline from the project root:

```bash
make deploy
```

This runs the following commands:

```bash
npm --prefix functions ci
npm --prefix functions test
quarto render
npx firebase-tools@latest deploy --only hosting
```

This performs a clean installation of the function dependencies, runs the
function tests, renders the Quarto website into `_site`, and deploys Firebase
Hosting. Because both widget functions are pinned to the Hosting release,
Firebase also deploys those functions.

For initial authentication:

```bash
make login
```
