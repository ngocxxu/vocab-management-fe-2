# Live updates (Socket.IO)

Socket.IO pushes progress and results to the browser. The notification socket is on the `/notification` namespace. The chat socket is on the `/chat-bot` namespace (see [AI chat](/docs/architecture/backend-ai-chat)).

## Notification namespace

1. The client connects to `/notification` and sends `join-user-room`.
2. The server adds the socket to the room `user-<id>` and replies with `joined-user-room`.
3. The server sends events to that room, so only the user's own sockets receive them.

Events on this namespace:

| Event | Meaning |
|---|---|
| `notification` | A new in-app notification. |
| `multiple-choice-generation-progress` | Multiple choice generation status. |
| `fill-in-blank-choice-generation-progress` | Fill-in-blank choice generation status. |
| `fill-in-blank-evaluation-progress` | Fill-in-the-blank grading status. |
| `audio-evaluation-progress` | Translation audio grading status. |
| `dialogue-generation-progress` | Dialogue generation status. |
| `subject-generate-result` | Subject suggestions are ready. |
| `vocab-generate-text-target-result` | A text target is ready. |

If a client misses an event, the job status route `GET /api/v1/vocab-trainers/:id/exam/jobs/:jobId` returns the current state.

## Multiple servers

The `RedisIoAdapter` uses the Redis adapter. An event sent from a worker on one server reaches a socket on another server. The adapter uses the WebSocket transport only. Polling keeps its session in one server's memory, so it would fail when requests move between servers.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/platform/events/gateway/notification.gateway.ts` | Notification namespace and events. |
| `vocab-management-be-2/src/shared/adapters/redis-io.adapter.ts` | Redis adapter for multiple servers. |

## Related

- [Backend](/docs/architecture/backend)
- [Real time: SSE and WebSocket](/docs/architecture/backend-realtime-sse-ws)
- [Background jobs](/docs/architecture/backend-background-jobs)
