# API Keys

API keys let other tools add words to your vocab list. For example, an iOS Shortcut can add a word for you. Each key has one permission and one target folder.

## What it does

- Creates a personal key with one permission: `Quick-add vocab`. Quick-add adds a new word to the folder you choose.
- Shows each key's `Permissions`, `Folder`, `Created` date and `Last Used` date. `Last Used` shows `Never` if the key has not been used.
- Lets you delete a key with `Delete API key`.

## How to use it

1. Open `API Keys` from the sidebar.
2. Click `Create API Key`.
3. Enter a `Key Name`, for example `iOS Shortcut`.
4. Tick `Quick-add vocab` under `Permissions`.
5. Open `Target Folder` and choose a language folder. Click `Create`.
6. Copy the key. Click the copy icon next to the key. The button at the bottom reads `Copy it first` until you copy the key. After that it reads `Done`. Click `Done`.
7. Put the key in your iOS Shortcut or other tool. Keep the key private.

## Rules

- The full key is shown only once, in the dialog `Copy your API key now`. Copy it before you close the dialog. You cannot view it again after that.
- `Key Name` is required. It can be up to 100 characters.
- You must tick `Quick-add vocab` and choose a `Target Folder` before `Create` is enabled.
- If you have no language folder, the form shows `Go to Library`. That button opens your Library in a new tab. Create a folder there, then click `Refresh`.
- A word added by quick-add is saved first, with no translation. The app then adds a translation with AI in the background.
- Quick-add counts toward your daily word limit. See `Plan` in [Profile](/docs/guide/profile).
- Deleting a key cannot be undone. Anything that uses the key stops working right away.
- Free users do not see `API Keys` in the sidebar. If a Free user opens the page, the app sends them to the Dashboard.

## Related pages

- [Vocab list](/docs/guide/vocab-list)
- [Library](/docs/guide/library)
- [Profile](/docs/guide/profile)
