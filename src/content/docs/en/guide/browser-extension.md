# Browser extension

The browser extension saves a word from any web page. Select the word, right-click, and choose `Add to Vocabulary`. The word goes to the folder and subjects you chose in settings.

## What it does

- Adds the text you select on a web page to your vocabulary.
- Saves each word to the folder and subjects you set.
- Lets you sign in with email and password, or with Google. New users can sign up from the same form.

## How to use it

1. Install the extension. See How to install below.
2. Sign in. If you are signed out, the extension popup shows the sign-in form.
3. Open the popup. Click the menu icon, then click `Settings`. On the settings page, choose an `Active Folder` and `Active Subjects`, then click `Save Settings`.
4. Select a word on a web page. Right-click it and choose `Add to Vocabulary`.

## Cooldown

- You can add a new word once every 60 seconds.
- While you wait, the menu shows the time left, for example `Add to Vocabulary (wait 45s)`.
- If you try too early, a notification tells you how long to wait.

## Rules

- Sign in before you add words. If you are signed out, Chrome shows a notification: `Please login first to add vocabulary`.
- Choose an active folder and subjects first. If they are missing, Chrome shows a notification: `Please configure folder and subject in settings first`.
- The 60-second wait applies to your account in this browser. It starts only after a save succeeds.

## How to install

The repository README explains how to install the extension from source:

1. Run `pnpm install`, then run `pnpm build`.
2. Open `chrome://extensions` in Chrome.
3. Turn on `Developer mode`.
4. Click `Load unpacked` and choose the `dist` folder.

The code is on GitHub: [vocab-extension](https://github.com/ngocxxu/vocab-extension).

## Related pages

- [Getting started](/docs/guide/getting-started)
- [Library](/docs/guide/library)
- [Subjects](/docs/guide/subjects)
