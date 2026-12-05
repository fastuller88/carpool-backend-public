# Chat, notifications, and live availability

## Three related experiences

1. **Chat:** participant conversation, with persisted content and live updates.
2. **Notifications:** contextual messages about bookings, proposals, cancellation, and evaluations.
3. **Availability:** updates to the seat-selection view for participants looking at a journey.

They share parts of the messaging infrastructure but are not the same business flow.

## Chat sequence

```mermaid
sequenceDiagram
    participant S as Sender interface
    participant A as HTTP API
    participant D as MongoDB
    participant IO as Socket.IO
    participant R as Receiver interface
    S->>A: POST updateChat
    A->>D: Append conversation content and update indicators
    A-->>S: HTTP response
    S->>IO: SEND_CHAT for conversation room
    IO-->>R: CHAT event
```

The interface sends the message, sender/receiver profile identifiers, sender name, conversation context, and timezone-related data. The backend creates a content entry with an identifier and timestamp and marks the receiver profile's message indicator. The socket event is a live notification path; it is not the sole durable copy of the conversation.

## Room and event vocabulary

| Event | Direction | Meaning |
| --- | --- | --- |
| `ROOM` | Client → server | Request membership in the specified room. |
| `SEND_CHAT` | Client → server | Notify the server of a conversation update. |
| `CHAT` | Server → room | Deliver the conversation update to connected clients. |
| `SEND_MESSAGE` | Client → server | Notify the journey room of an availability change. |
| `MESSAGE` | Server → room | Signal an availability update. |
| `userJoin` / `userDisconnect` | Server → clients | Connection presence events; these are not booking confirmations. |

The trip room is keyed by the journey identifier. Conversation-room usage is associated with the message/conversation identifier. Persisted booking state remains the responsibility of HTTP workflows and MongoDB documents.

## Notification context

A message can carry a tour's date, departure, timezone, and track endpoints, plus booking context or the requested tour involved in a driver proposal. Type and subtype distinguish the purpose of the notification. This contextual data allows the interface to present actions such as responding to a booking request rather than treating every message as free-form chat.

Email and push delivery supplement the in-app experience. Delivery attempts in the source do not prove receipt on a device; runtime delivery verification is outside this historical reading.

## Behavior to preserve later

- A saved conversation can be read independently of a transient socket event.
- Chat participants retain their profile identity and trip/booking context.
- Availability refreshes do not masquerade as chat content or booking acceptance.
- Reconnecting a client should be specified separately from emitting live events.
- A booking response changes the reservation through its API workflow, not merely through a notification appearing on screen.

## Sources

[Message controller](../api/controllers/messages/lomodeboaMessagesController.js) · [Message model](../api/models/messages/lomodeboaMessagesModel.js) · [Socket handlers](../server.js)

This document describes the original implementation through static source review. “Observed” means a read, write, or transition was traced in the reviewed code; it does not mean the application was executed. A schema field without an identified consumer is not automatically obsolete. Future behavior specifications and improvements belong to a separate modernization stage.
