# Browser extension

## Overview

The browser extension is a Chrome extension. It uses Manifest V3, the current extension format. It is built with Vite and the CRXJS plugin. The code uses React 19, TypeScript, Tailwind CSS, and pnpm.

## How it works

The extension has five parts:

- **Background service worker.** It runs the right-click menu, calls the backend API, and checks the wait time between saves.
- **Content script.** It runs on web pages and reads the text you select.
- **Popup.** The small window that opens from the toolbar icon. When you are signed out, it shows the sign-in form.
- **Options page.** The settings for folders and subjects.
- **Shared code.** Types, storage helpers and constants.

Sign-in:

- Email and password use `/auth/signin`. Google uses `/auth/oauth`, then `/auth/oauth/sync` after the callback.
- Both paths use Supabase on the backend.
- The extension keeps the session in `chrome.storage.local`.

Saving a word:

- The background worker reads the folder and subjects saved for your account, then calls `/vocabs`.
- After a successful save, it stores the time. The next save must wait 60 seconds.

While the move to Auth0 is in progress, the backend accepts these Supabase tokens on protected routes.

## Key files

- `manifest.config.ts`: the extension manifest.
- `src/background/context-menu.ts`: the right-click menu and the save flow.
- `src/background/vocab-create-cooldown.ts`: the 60-second wait between saves.
- `src/shared/utils/storage.ts`: reads and writes `chrome.storage.local`.
- `src/shared/constants.ts`: API paths and the wait length.

## Related pages

- [Overview](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Mobile app](/docs/architecture/mobile)
