# Overview

## What Vocab is

Vocab is a web app for learning words. It also has a mobile app and a browser extension. You make word lists, group them by subject, and practice in a trainer. The trainer uses spaced repetition. It shows each word again just before you might forget it. You can also let AI apps, such as ChatGPT or Claude, read, add, change and delete your words. This feature is called Connect AI.

The project has five repositories:

- **Frontend (FE)**: the web app, built with Next.js, a React framework. It builds the pages you see.
- **Backend (BE)**: an API built with NestJS, a Node.js framework. It checks the rules and reads and writes data.
- **Mobile app**: an Expo app for phones. It uses the same backend API.
- **Browser extension**: a Chrome extension that saves words from web pages. It uses the same backend API.
- **Infrastructure**: deploys the frontend and the backend, and sets up the database and Redis.

Sign-in uses two services:

- **Auth0**: the sign-in service for the web app. It handles Google and password sign-in. Auth0 holds passwords. Vocab does not store them.
- **Supabase**: an older sign-in service. The mobile app and the browser extension sign in with it. The backend still accepts Supabase tokens while the move to Auth0 is in progress.

## How it works

```mermaid
flowchart TD
  browser["Browser"] --> frontend["Frontend (Next.js)"]
  browser --> auth0["Auth0 sign-in"]
  frontend --> auth0
  frontend --> backend["Backend (NestJS API)"]
  mobile["Mobile app (Expo)"] --> backend
  mobile --> supabase["Supabase sign-in"]
  extension["Browser extension"] --> backend
  backend --> supabase
  backend --> db["PostgreSQL"]
  backend --> redis["Redis"]
  infra["Infrastructure repo"] -.-> frontend
  infra -.-> backend
```

Read the diagram from top to bottom. Your browser talks to the frontend and to Auth0. The frontend calls the backend for data. The mobile app and the browser extension call the backend too. Only the backend reads the database. PostgreSQL is the database. Redis runs background jobs and rate limits. The dotted lines show that the infrastructure repository deploys the frontend and the backend.

A data request works like this:

1. Your browser asks the frontend for a page.
2. The frontend reads your session cookies. A cookie is a small note that the browser stores. Page scripts cannot read these cookies.
3. The frontend calls the backend with an access token. This is a signed token (a JWT) that proves who you are.
4. The backend checks the token and returns your data.

Sign-in works like this:

1. The frontend sends you to Auth0. It uses PKCE, a safety step that checks the same app started and finished the sign-in.
2. You sign in at Auth0. Auth0 sends you back with a one-time code.
3. The frontend swaps the code for tokens on the server and saves them in cookies.
4. The frontend tells the backend about the sign-in. The backend creates your user record the first time.

The mobile app and the browser extension sign in with Supabase instead. See [Mobile app](/docs/architecture/mobile) and [Browser extension](/docs/architecture/extension).

## Key files

- `src/proxy.ts`: guards signed-in pages.
- `src/app/api/auth/callback/route.ts`: finishes sign-in.
- `vocab-management-be-2/src/auth/services/auth-token.service.ts`: checks Auth0 tokens.
- `vocab-management-be-2/src/app/application.module.ts`: lists backend modules.

## Related pages

- [Frontend](/docs/architecture/frontend)
- [Backend](/docs/architecture/backend)
- [Mobile app](/docs/architecture/mobile)
- [Browser extension](/docs/architecture/extension)
- [Infrastructure and deploy](/docs/architecture/infrastructure)
- [Key decisions](/docs/architecture/key-decisions)
- [Getting started](/docs/guide/getting-started)
