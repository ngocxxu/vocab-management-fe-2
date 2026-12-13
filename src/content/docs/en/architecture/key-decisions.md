# Key decisions

## Overview

Big design choices are written as Architecture Decision Records (ADRs). Each ADR is a short note with the problem, the choice, and the trade-off. A trade-off is what you give up. Six of the backend repository's nine ADRs are listed below. Links open the full ADR on GitHub.

## Decisions

**Logins map to users by issuer and subject, not by email.** ([ADR 0003](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0003-identity-table-keyed-by-issuer-subject.md)) Each login is one row that points to a user. An email address is not a safe key, because it can be unverified or reused. Trade-off: every existing user needs a row before the switch to Auth0. An email clash on first login needs an admin to link the accounts by hand.

**A user links a second login from a signed-in session.** ([ADR 0004](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0004-user-initiated-account-link.md)) A new login whose email already belongs to another user is refused. The user signs in with the old login, then links the new one. The check uses a single-use nonce (a random value that works once), a sign-in less than five minutes old, and a verified ID token. Trade-off: for social logins such as Google, the provider's own session can pass the fresh sign-in check. The ADR accepts this limit.

**Queues stay on Bull.** ([ADR 0005](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0005-stay-on-bull-for-queues.md)) The code mixed two queue libraries, Bull and BullMQ. The dead-letter listener never fired, so failed jobs were not recorded. The team removed the mix and kept Bull. Trade-off: Bull is in maintenance mode. A future move should change all queues at once.

**Change capture only wakes the worker.** ([ADR 0001](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0001-cdc-webhook-ignores-payload.md)) A change feed (Sequin) sends a webhook when vocab rows change. The handler ignores the message and only wakes the embedding worker. The worker checks real changes with SQL, and it also checks every 30 seconds. Trade-off: the worker re-checks more rows than it strictly needs. In return, a lost webhook only makes search results stale, for up to about 30 seconds.

**AI clients get their own audience and short tokens.** ([ADR 0006](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0006-mcp-auth-cimd-and-audiences.md)) MCP tokens work only on the MCP API, and web tokens are refused there. An admin must import each AI client before it can get tokens. MCP access tokens last 15 minutes, so revoked access ends within 15 minutes. Trade-off: each new AI client needs an admin step first.

**A counted attempt is recorded under a lock.** ([ADR 0009](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0009-count-pass-under-the-trainer-lock.md)) An attempt counts only if it starts a new reminder cycle. Multiple-choice answers lock the trainer row inside one database transaction. The AI grading path decides when its job is queued and stores the result, so a retry does not count again. Trade-off: a multiple-choice submit gets a 409 error while an AI job for the same trainer runs.

## Related pages

- [Overview](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Infrastructure and deploy](/docs/architecture/infrastructure)
