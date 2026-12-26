# Real time: SSE and WebSocket

The API has two live channels. SSE sends events from the server to one client. WebSocket runs in both directions and is used for the notification and chat sockets.

## Compare

| | SSE | WebSocket |
|---|---|---|
| Endpoint | `GET /api/v1/sse/events` | Namespaces `/notification` and `/chat-bot` |
| Direction | Server to client | Both ways |
| Auth | The request passes the global auth guard | Socket checks on connect |

## SSE details

- The response type is `text/event-stream`.
- Each user has one open connection. A new connection replaces the older one for the same user.
- The server sends a keep-alive comment every 30 seconds.
- The connection is removed when the client disconnects.
- The SSE service can send an event to one user (`sendToUser`), a list of users (`sendToUsers`) or all users (`broadcast`).

## WebSocket details

- The notification socket is covered in [Live updates (Socket.IO)](/docs/architecture/backend-realtime-socketio).
- The chat socket is covered in [AI chat](/docs/architecture/backend-ai-chat).

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/platform/sse/controllers/sse.controller.ts` | SSE route. |
| `vocab-management-be-2/src/domains/platform/sse/services/sse.service.ts` | Connections and sending. |
| `vocab-management-be-2/src/domains/platform/sse/README.md` | SSE notes. |
| `vocab-management-be-2/src/domains/chat/gateway/chat-bot.gateway.ts` | Chat socket. |

## Related

- [Backend](/docs/architecture/backend)
- [Live updates (Socket.IO)](/docs/architecture/backend-realtime-socketio)
- [AI chat](/docs/architecture/backend-ai-chat)
