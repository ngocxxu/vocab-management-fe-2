# Server Actions encryption key

## The error

```
Failed to find Server Action "<id>". This request might be from an older or newer deployment.
```

The browser called a Server Action ID that the running server does not know.

## Cause

Next.js makes a **random** encryption key on every `next build`
(`build/index.js`: "Generate a random encryption key for this build"). The key
encrypts values that Server Actions close over, and Next.js also uses it to make
hashes. So two builds, or two instances that each built their own copy, do not
share it.

Typical triggers:

- A deploy while users still have an old tab open.
- Several instances behind a load balancer that run different builds.
- Dev: Turbopack restarted or rebuilt while a tab stayed open.

## Fix

Local dev only: set one fixed key in `.env` (see `.env.example`).

```bash
openssl rand -base64 32
```

Docker and CI do **not** pass the key on purpose. Next.js stores the build key
in `.next/server`, and the runner image copies that folder. A fixed key passed
at build time would ship inside the image. So each Docker build makes its own
random key.

Trade-off:

- Every deploy changes the key, so a tab that was open before the deploy hits
  this error once. A hard reload fixes it.
- All instances must run the same image. Do not build a separate image per
  instance.
- If the key was ever passed to an image that was public, rotate it and delete
  the old GitHub secret `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`.
