# Frontend

## Overview

The frontend is a Next.js 16 app. It uses React 19, TypeScript, and Tailwind CSS v4 for styles.

The app has three groups of pages:

- **Public pages**: the landing page and the `/docs` guides.
- **Signed-in pages**: the dashboard, word lists, trainer, and profile.
- **Sign-in routes**: start, finish, refresh, and end a session.

The app does not use an Auth0 SDK. It runs the sign-in steps itself.

## How it works

- **Server and client parts.** Pages load data on the server. Client components, such as forms and dialogs, run in your browser.
- **Server actions.** A server action is a server function that the browser can call. Each action checks the user, calls the backend, and then refreshes the page data.
- **serverApi.** This helper calls the backend and adds your access token. If the backend answers 401 (not signed in), it refreshes the token once and tries again.
- **Layering rules.** ESLint enforces the structure. UI components cannot call the API or `fetch()` directly.
- **Session cookies.** The access-token cookie lasts 1 hour. The refresh-token cookie lasts 7 days. The guard in `src/proxy.ts` uses the refresh token to get a new access token when the old one is missing or has 60 seconds or less left. If that refresh fails and the access token is missing or expired, it sends you to sign in. With no refresh token, it sends you to sign in only when the access token is missing.
- **Refresh lock.** Auth0 rotates refresh tokens, so each one works only once. A lock lets parallel requests share one refresh. Without it, a request could use a token that was already used.
- **Languages.** English (`en`) and Vietnamese (`vi`) are supported. A locale cookie stores your choice. The choice also goes to the backend and to the Auth0 login page.
- **/docs.** Guide pages are Markdown files. Only pages listed in `nav.ts` are shown. If a Vietnamese file is missing, English is shown, and a test fails.

```mermaid
flowchart LR
  request["Page request"] --> guard["Route guard (src/proxy.ts)"]
  guard --> page["Server page or action"]
  page --> api["serverApi"]
  api --> backend["Backend API"]
```

Read the diagram from left to right. Every request passes the route guard first. A server page or action then calls the backend through serverApi. Your browser never reads the access token, because it sits in an HttpOnly cookie. HttpOnly means page scripts cannot read the cookie.

## Key files

- `src/proxy.ts`: route guard and token refresh.
- `src/utils/server-api.ts`: calls the backend.
- `src/actions/auth.ts`: `requireAuth()` and `verifyUser()`.
- `src/libs/refresh-lock.ts`: shares one refresh call.
- `src/utils/auth-cookies.ts`: cookie settings.
- `src/features/docs/services/server/load-doc.ts`: loads `/docs` pages.

## Related pages

- [Overview](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Key decisions](/docs/architecture/key-decisions)
- [Getting started](/docs/guide/getting-started)
