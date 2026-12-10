# E2E tests (Playwright)

Specs live in `e2e/`. Run with `pnpm test:e2e` (`pnpm test:e2e:ui` for the UI). They never run on push; `.github/workflows/e2e.yml` runs them by hand only. To get screenshots of a PR's pages, add `e2e/qa-shots.json` to the PR; see [QA screenshots](#qa-screenshots).

## Isolation from dev

Playwright (`playwright.config.ts`) starts both servers: frontend `:3101`, backend `:3100` (`../vocab-management-be-2`, override with `E2E_BE_DIR`). The backend uses database `vocab_e2e` and Redis db 1, and is migrated, reset and seeded on every run.

## Setup

1. Once: copy `.env.e2e.example` to `.env.e2e` in both repos and fill them in. The test Auth0 accounts live there.
2. Each session, in the backend repo: `docker compose up -d postgres redis`.
3. Stop the frontend `pnpm dev`; two `next dev` in one folder conflict.

`e2e/preflight.mjs` fails fast when postgres (:5433) or redis (:6379) is down.

## Auth

`e2e/auth.setup.ts` signs the e2e user in through Auth0 (`e2e/auth0.ts`) and saves the session to `e2e/.auth/` for the other specs. Specs that sign out use their own user, because signing out revokes that user's sessions on the backend.

## QA screenshots

A PR from this repo gets screenshots of its pages when it has `e2e/qa-shots.json`. The workflow starts when the PR opens and on each new push. The file lists the PR's shots:

```json
{
  "pr": 58,
  "shots": [
    { "name": "dashboard-empty", "path": "/dashboard", "width": 1440 },
    { "name": "library-narrow", "path": "/library", "width": 320 }
  ]
}
```

- `pr`: this PR's number. Add the file after the PR is open, so you know the number. The run fails when it does not match, so an old file from another PR is never used.
- `shots`: 1 to 5 entries. All shots are light mode.
- `name`: lowercase letters, digits and dashes. Unique within the file. It appears in the file name and the comment.
- `path`: starts with `/`. Paths under `/admin` use the admin login. Other paths use the user login. The shot waits for an `h1` on the page.
- `width`: 320 to 1920 px. Each shot is a full-page screenshot in a 900 px tall viewport.
- Placeholders: `path` may use `{folderId}`, `{wordId}`, `{trainerId}` and `{typedTrainerId}`. The run creates one shared set of test data (a folder, two words, and two FSRS trainers: flip card and typed answer) and fills them in. For example, `"/vocab-trainer/{trainerId}/review"`. Other names fail the manifest check. The data is defined in `e2e/qa-seed.ts`. A PR adds a placeholder there only when its shot needs a kind of record that does not exist yet.
- `steps` (optional): named clicks to make before the screenshot, in order, up to 4. `"start-review"` starts an FSRS review session and waits for the first card. `"show-answer"` reveals the answer on a flip card. `"check-typed"` types a wrong answer on a typed card and clicks Check. Each step waits for its result before the next one. The list is in `e2e/qa-screenshots.spec.ts` (`STEP_NAMES`).

`.github/workflows/qa-screenshots.yml` then:

1. Runs the `@qa` specs in `e2e/qa-screenshots.spec.ts` with `QA_SCREENSHOTS=1`. They read the manifest.
2. Pushes the PNGs to the `qa-screenshots` branch, under `pr-<number>/<head-sha>/`.
3. Posts a PR comment, or updates the one from an earlier run. The images follow the manifest order.

- It needs the same `E2E_AUTH0_*` secrets and `AUTH0_CLIENT_SECRET` as `e2e.yml`.
- The PR's code runs with those secrets as soon as the PR opens. Nobody reads it first. The PR can also change the workflow itself. The job's token has `contents: write`, and PR code runs in the same job.
- Fork PRs are skipped, because they get no secrets.
- A PR without `e2e/qa-shots.json` skips the job and posts no comment.
- The comment's images load from `raw.githubusercontent.com`, so they show only when the repo is public.
- The `qa-screenshots` branch keeps every run. Delete old `pr-*` folders when it grows.

Local run (same setup as `pnpm test:e2e`, plus a manifest file):

```bash
QA_SCREENSHOTS=1 pnpm exec playwright test --grep @qa
```

Images go to `qa-screenshots/` (gitignored). Leave `QA_PR_NUMBER` unset locally, so the `pr` check is skipped. Without `QA_SCREENSHOTS`, `pnpm test:e2e` skips the `@qa` tests and does not read the manifest.
