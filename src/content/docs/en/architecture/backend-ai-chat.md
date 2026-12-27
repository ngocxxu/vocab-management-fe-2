# AI chat

Chat replies run in the background. The model can call tools in a loop. Each step is sent to the browser over the chat socket.

## Steps

1. The client sends a message on the `/chat-bot` socket. A message that is too long gets `ai_error` with `MESSAGE_TOO_LONG`. Each tier has a rate limit per window: ADMIN 100, MEMBER 30 and GUEST 10. Going over the limit gets `ai_error` with `RATE_LIMITED`.
2. The message is saved and put on the `AI_CHAT` queue. The server replies with `message_queued`.
3. The processor runs the agent loop. Each step the model replies or calls a tool. The loop stops after 10 steps for ADMIN, 7 for MEMBER and 3 for GUEST.
4. If the model answers only with the out-of-scope marker, the app sends a fixed reply and makes no extra AI call.
5. Tool calls that need confirmation send `ai_confirm_required`. Tool use sends `ai_tool_used`. The end of a reply sends `ai_done`. A failure sends `ai_error` with a code.
6. If the loop runs out of steps, the error is reported to Sentry.

## Diagram

```mermaid
flowchart TD
    A[Message on /chat-bot] --> B{Length and rate limit OK?}
    B -->|No| C[ai_error]
    B -->|Yes| D[Save and queue on AI_CHAT]
    D --> E[Model reply]
    E -->|Text| F[Save reply, send ai_done]
    E -->|Tool call| G{Writes data?}
    G -->|Yes| H{User confirms?}
    H -->|No| I[Action cancelled]
    H -->|Yes| J[Run tool, sum up, stop]
    G -->|No| K[Run tool]
    K -->|Next step, up to the tier limit| E
```

## Cancel

Cancel sets a flag in Redis under `CHAT_CANCEL_KEY`. The flag lasts 300 seconds. The processor checks it, and the `chat:cancel` channel carries the signal.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/chat/gateway/chat-bot.gateway.ts` | Chat socket events. |
| `vocab-management-be-2/src/domains/chat/services/chat.service.ts` | Saves and queues messages. |
| `vocab-management-be-2/src/domains/chat/processors/chat.processor.ts` | Agent loop and step limits. |
| `vocab-management-be-2/src/domains/chat/constants/chat.constants.ts` | Limits and TTLs. |
| `vocab-management-be-2/src/domains/chat/utils/out-of-scope-marker.util.ts` | Out-of-scope marker. |

## Related

- [Backend](/docs/architecture/backend)
- [Real time: SSE and WebSocket](/docs/architecture/backend-realtime-sse-ws)
- [Errors and logs](/docs/architecture/backend-errors-logging)
