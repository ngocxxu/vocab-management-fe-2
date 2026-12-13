# Vocab Intelligence Frontend

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · pnpm. Frontend only; the NestJS backend lives in `../vocab-management-be-2`. Scripts are in `package.json`; ESLint (`@antfu/eslint-config`, no Prettier) and Lefthook enforce style, so run them instead of memorising rules.

**Done** = `pnpm lint`, `pnpm check:types` and `pnpm test` all pass. Run `pnpm check:deps` (Knip) after adding or removing exports; it has known pre-existing findings, so compare against `main`.

## Layering (ESLint-enforced)

```
Page/Layout → server action (src/actions) → serverApi (src/utils/server-api.ts) → NestJS
Client component → server action → serverApi → NestJS
Client component → axios (src/libs/axios.ts) → /api route → NestJS   (rare; prefer actions)
```

- UI (`src/components/**`, `src/features/**/ui/**`, `src/shared/ui/**`) and pages take data through props, hooks, feature server services or actions. Raw API clients and `fetch()` stay in services and actions.
- Cross-feature imports go through `@/features/<name>`; inside a feature use relative imports.
- Import UI primitives from `@/shared/ui/*`. Those files are one-line re-exports of `src/components/ui` (shadcn, restyle via CVA or classes at the usage site) and hold no logic.

## Conventions the linter cannot see

- Types are `T`-prefixed `type` aliases, enums `E`-prefixed. `any` becomes `unknown` plus narrowing.
- Colours come from semantic tokens (`bg-background`, `text-foreground`, `bg-destructive`…) defined in `src/styles/global.css`. Tailwind palette colours and `white`/`black` fail lint.
- Log with `logger` from `@/libs/Logger`.
- Icons come from `@solar-icons/react/ssr`. Class merging uses `cn()` from `src/libs/utils.ts`.
- State: server components + `revalidatePath()`, React state, `react-hook-form` + Zod (`src/libs/validations/`). No global store.

## Server actions

Every mutating action in `src/actions/` follows this order, with an explicit return type:

```ts
'use server';
export async function createVocab(data: TCreateVocab) {
  await requireAuth();
  try {
    const result = await vocabApi.create(data);
    revalidatePath('/vocab-list');
    return result;
  } catch (error) {
    throw toActionError(error, 'Failed to create vocabulary');
  }
}
```

Export it from `src/actions/index.ts`.

## Adding things

- **Endpoint**: `API_ENDPOINTS` and `API_METHODS` in `src/utils/api-config.ts`, then a method on the domain API in `src/utils/server-api.ts`.
- **Env var**: `src/libs/Env.ts` (Zod), `.env.example`, and a Dockerfile `ARG`/`ENV` when it is `NEXT_PUBLIC_*`.
- **Feature**: `src/features/<name>/` (`services/server`, `hooks`, `ui`, root `index.ts`), actions in `src/actions/<name>.ts`, types in `src/types/<name>.ts` (both barrel-exported), page in `src/app/(app)/<name>/page.tsx`.
- **Protected route**: add the prefix to `PROTECTED` in `src/proxy.ts`. `/admin` also 404s non-admins from its layout.

## Auth

Auth0 Authorization Code + PKCE (`src/libs/auth0.ts`, `src/app/api/auth/{login,callback,link,refresh,signout,verify}`). Link mode (`POST /api/auth/link`, then the callback's link branch) connects a second sign-in method to the signed-in User: the callback sends the ID token to the BE and writes no session cookies. The backend issues HttpOnly `accessToken`/`refreshToken` cookies (`src/utils/auth-cookies.ts`), so client JS never sees tokens. `requireAuth()` and `verifyUser()` live in `src/actions/auth.ts`.

Refresh tokens rotate, so concurrent refreshes race. All refresh paths (`src/proxy.ts`, `/api/auth/refresh`, `actions/auth.ts`, browser 401s) must go through `src/libs/refresh-lock.ts` / `auth-refresh-client.ts`. Read `docs/auth-refresh-lock.md` before touching any of them.

## Gotchas

- Middleware is `src/proxy.ts`, not `middleware.ts`. Its matcher must keep excluding `monitoring` (Sentry tunnel).
- Tailwind v4 is CSS-first (`global.css`); `tailwind.config.js` is vestigial.
- Dev runs Turbopack on port 3001.
- `suppressHydrationWarning` on `<html>`/`<body>` is deliberate (browser extensions).
- Dockerfile output tracing (`outputFileTracingRoot/Includes`) fixes a Sentry `clientReferenceManifest` failure; keep it.
- Version-bump commits carry `[skip ci]` to stop release loops; commits follow Conventional Commits (commitlint).

## Public docs

`/docs` is public. Guide pages live in `src/content/docs/{en,vi}/guide/` and explain what each screen does for users. They are read from disk at request time, and `next.config.ts` ships them with the standalone build through `outputFileTracingIncludes`. When a screen's behaviour changes, update its Guide page in both `en` and `vi` in the same PR. `src/features/docs/services/server/load-doc.test.ts` fails when a page is missing either language.

New screenshots in `public/docs/guide/` need a matching entry in `DOC_IMAGE_SIZES` in `src/features/docs/ui/DocMarkdown.tsx`, so the page reserves their space before the image loads.

## Sentry

Capture is off unless `SENTRY_ENABLED=true` (server) / `NEXT_PUBLIC_SENTRY_ENABLED=true` (browser). The DSN is a destination, never a switch. `Sentry.init` is called unconditionally with `enabled`; payloads are scrubbed by allowlist. Read `docs/sentry.md` before changing `src/instrumentation*.ts`, `src/libs/sentry-*.ts` or `next.config.ts` Sentry options.

## E2E

Playwright (`pnpm test:e2e`) runs against the real backend and a dedicated database. The full suite runs locally or by hand in CI (`e2e.yml`), never as a push gate. A PR with `e2e/qa-shots.json` gets up to 5 light-mode screenshots on each push. Setup, ports and the screenshot flow: `docs/e2e.md`.

## Agent skills

- Issues: GitHub Issues via `gh`, see `docs/agents/issue-tracker.md`; labels in `docs/agents/triage-labels.md`.
- Domain docs: `docs/agents/domain.md`.

## Cloud runs

Rules for cloud runs are in `docs/cloud-runs.md`. Read that file first.
