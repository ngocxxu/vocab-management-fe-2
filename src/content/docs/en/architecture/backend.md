# Backend

## Overview

The backend is a NestJS API written in TypeScript. NestJS groups code into modules. Each module owns one feature, such as vocab, trainers, or reminders.

Data lives in PostgreSQL. The code reads and writes it with Prisma, a database toolkit. Redis runs background jobs and rate limits. Qdrant, a vector database, stores embeddings. An embedding is a list of numbers that stands for the meaning of text. This lets the app search by meaning.

## How it works

- **Routes.** Routes sit under a shared prefix, such as `/api/v1`. A validation step checks request data against DTO classes. A DTO describes the shape of a request.
- **Auth on every route.** A global guard reads the bearer token. It checks the Auth0 signature, issuer, audience, and expiry. Public routes skip this check. Roles come only from the database, never from token claims.
- **Identity table.** Each login maps to one user row by issuer and subject. Email is never used to join accounts. A legacy Supabase path still accepts old sessions. It logs each use, so it can be removed later.
- **Background jobs.** Bull queues on Redis run email, push messages, chat replies, and AI jobs. A scheduler checks reminders on a timer.
- **Live updates.** Socket.IO sends chat and notification updates. A Redis adapter lets any API instance reach any open connection.
- **Search.** When a vocab word changes, a worker builds a new embedding and stores it in Qdrant. The worker checks for changes every 30 seconds. A change feed, Sequin, sends a webhook that wakes the worker sooner.
- **AI and MCP.** A factory picks an AI provider by name, such as Gemini or Groq. The MCP endpoint lets AI apps use nine tools. MCP is the standard protocol that connects AI apps to tools. Each tool checks its scope, which is a permission such as read or write. Free-plan users cannot use MCP.

```mermaid
flowchart TD
  req["HTTP request"] --> auth["Global auth guard"]
  auth --> limit["Per-user rate limit (Redis)"]
  limit --> pipe["Validation"]
  pipe --> ctrl["Controller"]
  ctrl --> svc["Service and repository"]
  svc --> db["PostgreSQL"]
```

Read the diagram from top to bottom. Each request passes the auth guard, then the rate limit, then validation. A controller passes the work to a service. The service reads or writes PostgreSQL through a repository.

## Key files

- `vocab-management-be-2/src/server.ts`: starts the API.
- `vocab-management-be-2/src/app/application.module.ts`: lists the root modules.
- `vocab-management-be-2/src/auth/guards/global-auth.guard.ts`: checks tokens on each route.
- `vocab-management-be-2/src/auth/services/auth-token.service.ts`: verifies Auth0 tokens.
- `vocab-management-be-2/src/queues/queues.module.ts`: sets up background queues.
- `vocab-management-be-2/src/domains/mcp/guards/mcp-auth.guard.ts`: MCP access checks.
- `vocab-management-be-2/prisma/schema.prisma`: database models.

## Related pages

- [Overview](/docs/architecture/overview)
- [Frontend](/docs/architecture/frontend)
- [Key decisions](/docs/architecture/key-decisions)
- [Connect AI](/docs/guide/connect-ai)
