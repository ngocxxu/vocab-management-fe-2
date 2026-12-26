# Backend

## Overview

The backend is a NestJS API written in TypeScript. NestJS groups code into modules. Each module owns one feature, such as vocab, trainers, or reminders.

Data lives in PostgreSQL. The code reads and writes it with Prisma, a database toolkit. Redis runs background jobs and rate limits. Qdrant, a vector database, stores embeddings. An embedding is a list of numbers that stands for the meaning of text. This lets the app search by meaning.

## How it works

Each request follows the same path. The items below explain each part.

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

1. **Routes.** Routes sit under `/api/v1` and check request data against DTO classes. See [Route](/docs/architecture/backend-route).
2. **Auth on every route.** A global guard checks the Auth0 token. Roles come only from the database. See [Auth on every route](/docs/architecture/backend-auth).
3. **Identity table.** Each login maps to one user by issuer and subject. Email is never used. See [Identity table](/docs/architecture/backend-identity).
4. **Background jobs.** Bull queues on Redis run email, push, chat, and AI work. See [Background jobs](/docs/architecture/backend-background-jobs).
5. **Live updates.** Socket.IO sends chat and notification updates. See [Live updates (Socket.IO)](/docs/architecture/backend-realtime-socketio).
6. **Search.** A worker builds embeddings for changed words and stores them in Qdrant. See [Search](/docs/architecture/backend-search).
7. **AI and MCP.** A factory picks an AI provider. The MCP endpoint exposes tools to AI apps. See [AI and MCP](/docs/architecture/backend-ai-mcp).

## AI job dispatcher

AI jobs run in the background: question creation and grading. A dispatcher decides which job starts next. It checks the limits before each start.

### Why it exists

Before this change:

- The lock was per user. A second trainer of the same user got a 409 error: "Another exam is still being processed."
- Each AI queue ran 2 jobs at a time. Nothing limited the total across all queues and users, so many users could hit the AI provider limits together.
- Waiting jobs had no fair order.

Now:

- The lock is per trainer and job type. Two trainers of one user can both queue.
- Each user runs at most 1 job at a time.
- Users take turns (round-robin).
- At most 4 jobs run at once, for all users (M).
- At most 6 provider calls are in flight at once (N).
- At most 20 provider calls start in any 60-second window (RPM).

### Flow

1. A user submits a job. It goes to the end of the user's pending list in Redis. If the user has no running job, the user joins the turn list.
2. The dispatcher takes the next user in turn, if fewer than M jobs run. The job gets the user's running slot.
3. The job is added to Bull, the background queue. Bull runs up to 20 jobs per AI queue, so only the dispatcher limits the start.
4. Each provider call takes one of N permits, first come first served. Then it waits for a free RPM slot, runs, and gives the permit back.
5. The result is saved: questions or grades.
6. When the job ends (success, final failure, cancel, or stale), its lock and running slot are freed. The dispatcher then starts the next job.

| Redis key | Content |
|---|---|
| `ai:dispatch:ready` | List of users waiting for a turn, in order. |
| `ai:dispatch:pending:<userId>` | Waiting jobs of one user. |
| `ai:dispatch:running` | Set of users with a running job. |
| `ai:dispatch:running-job:<userId>` | The running job of one user. |
| `ai:calls:holders`, `ai:calls:waiting` | Permits in use and the call queue. |
| `ai:calls:rpm` | Call starts in the last 60 seconds. |

Each change is one Lua script in Redis. Two workers cannot start two jobs of one user.

### Lock and cancel

- **Lock key:** `lock:vocab-trainer:trainer:<trainerId>:<jobType>`. The same trainer and job type reuse the running job. A different trainer starts its own job.
- **Cancel a queued job:** the job is removed from the pending list. Its lock is released. Its batch cache is deleted. No provider call is made.
- **Cancel a running job:** a cancel flag is set and kept for 6 hours. If the job runs in this server process, its provider call is aborted. The batch cache is deleted, the slot is freed at once, and the waiting Bull job is removed. Other server processes see the flag before each batch and before each save, so they stop at the next check.
- **Endpoint:** `POST /vocab-trainers/:id/exam/jobs/:jobId/cancel`.

### Config and tick

| Setting | Default | Allowed range | Meaning |
|---|---|---|---|
| `ai.jobs.maxRunning` (M) | 4 | 1 to 20 | Jobs running at once. |
| `ai.calls.maxConcurrent` (N) | 6 | 1 to 50 | Provider calls in flight at once. |
| `ai.calls.maxPerMinute` (RPM) | 20 | 1 to 600 | Provider calls that may start in 60 seconds. |

- The three settings are system config. An invalid value is ignored, a warning is logged, and the default is used.
- The dispatcher reads them at each start, and the call gate reads them at each call. A change applies to the next job or call.
- Each provider call times out after 90 seconds. A permit expires 30 seconds after that, so a crashed process cannot hold a permit forever.
- **Recovery tick:** every 30 seconds the tick checks each running user. If the lock is gone or belongs to another job, the slot is freed, because the worker probably died. Locks of queued jobs are renewed so they do not expire while they wait. Then the dispatcher starts what the limits allow.

## Group A: Foundations and security

| Page | What it covers |
|---|---|
| [Route](/docs/architecture/backend-route) | Route prefix and request checks. |
| [Auth on every route](/docs/architecture/backend-auth) | The global guard and token checks. |
| [Identity table](/docs/architecture/backend-identity) | How a login maps to a user. |
| [Endpoints and roles](/docs/architecture/backend-endpoints-roles) | Roles, `@Public()` and `@Throttle` limits. |
| [Errors and logs](/docs/architecture/backend-errors-logging) | Exceptions, the circuit breaker, logs and Sentry. |

## Group B: Code rules and data

| Page | What it covers |
|---|---|
| [Architecture rules](/docs/architecture/backend-architecture-rules) | The layers each feature follows. |
| [Database](/docs/architecture/backend-database) | Prisma, PostgreSQL, table and column names. |
| [Redis and cache](/docs/architecture/backend-redis-cache) | Key prefixes and cache clearing. |
| [Environment variables](/docs/architecture/backend-env-vars) | Config files and the Joi schema. |

## Group C: Background and realtime

| Page | What it covers |
|---|---|
| [Background jobs](/docs/architecture/backend-background-jobs) | Queues, producers and the dead-letter queue. |
| [Scheduled jobs](/docs/architecture/backend-scheduled-jobs) | Timers and cron jobs. |
| [Live updates (Socket.IO)](/docs/architecture/backend-realtime-socketio) | The notification namespace and events. |
| [Real time: SSE and WebSocket](/docs/architecture/backend-realtime-sse-ws) | The SSE stream and the two socket namespaces. |

## Group D: Vocab and training

| Page | What it covers |
|---|---|
| [Vocab CRUD](/docs/architecture/backend-vocab-crud) | Create, update, delete, quota and CSV import. |
| [Statistics and mastery](/docs/architecture/backend-statistics-mastery) | Statistics routes and the FSRS mastery update. |
| [Trainer exam flow](/docs/architecture/backend-vocab-trainer) | Starting, submitting, cancelling and regrading an exam. |
| [Reminders and notifications](/docs/architecture/backend-reminders) | Reminder poller, email and notification routes. |
| [Catalogs](/docs/architecture/backend-catalog) | Languages, folders, subjects, word types and plans. |
| [Media upload](/docs/architecture/backend-media-upload) | Cloudinary upload signatures. |

## Group E: AI and integrations

| Page | What it covers |
|---|---|
| [Search](/docs/architecture/backend-search) | Embeddings, Qdrant and the change webhook. |
| [AI and MCP](/docs/architecture/backend-ai-mcp) | AI providers and tool registries. |
| [AI chat](/docs/architecture/backend-ai-chat) | The chat loop, limits and cancel. |
| [Public MCP](/docs/architecture/backend-public-mcp) | The public MCP endpoint, scopes and token lifetime. |

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/server.ts` | Starts the API. |
| `vocab-management-be-2/src/app/application.module.ts` | Lists the root modules. |
| `vocab-management-be-2/src/auth/guards/global-auth.guard.ts` | Checks tokens on each route. |
| `vocab-management-be-2/src/auth/services/auth-token.service.ts` | Verifies Auth0 tokens. |
| `vocab-management-be-2/src/queues/queues.module.ts` | Sets up background queues. |
| `vocab-management-be-2/src/domains/mcp/guards/mcp-auth.guard.ts` | MCP access checks. |
| `vocab-management-be-2/prisma/schema.prisma` | Database models. |
| `vocab-management-be-2/src/domains/ai/services/ai-job-dispatcher.service.ts` | Starts, cancels and frees AI jobs. |
| `vocab-management-be-2/src/domains/ai/services/ai-dispatch.scripts.ts` | Lua scripts for the queue and the call gate. |
| `vocab-management-be-2/src/domains/ai/services/ai-call-gate.service.ts` | Limits provider calls (N and RPM). |
| `vocab-management-be-2/src/domains/ai/services/ai-job-dispatcher.tick.ts` | The 30-second recovery tick. |
| `vocab-management-be-2/src/domains/ai/constants/ai-dispatch.constant.ts` | Limits, defaults and Redis keys. |

## Related pages

- [Overview](/docs/architecture/overview)
- [Frontend](/docs/architecture/frontend)
- [Connect AI](/docs/guide/connect-ai)
