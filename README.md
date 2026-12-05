<p align="center">
  <img src="docs/assets/kombicar-logo.png" alt="Kombicar" width="360">
</p>

# Carpool Backend

**The API and real-time services behind shared journeys, parcel bookings, and participant communication.**

Carpool, branded **Kombicar** in the application, connects drivers offering journeys with passengers and parcel senders. This backend manages participant profiles, trips, availability, booking responses, conversations, notifications, and reputation.

Built by **Johnatan Astudillo**, this is the backend of the Carpool product.

[Frontend](https://github.com/fastuller88/carpool-frontend-public)

## Origins and product evolution

Carpool is an independent shared-travel and parcel-delivery product. It evolved from the transport foundation I developed for **Tururuta**. Both products needed to represent journeys, route segments, schedules, capacity, and reservations, so I reused those existing capabilities while adapting the business workflows to a different operating model.

That foundation provided a starting point for a product centered on coordination between drivers and passengers: individual trip offers, passenger travel requests, driver proposals, automatic or approval-based bookings, chat, and reputation. The connection to Tururuta explains the product's origins and reused concepts; it does not place Carpool inside the Tururuta–BuscarFly platform.

For context on that earlier system, see [Transport Platform](https://github.com/fastuller88/transport-platform).

That continuity is visible in the data model: `Users` represents the access account, `Companies_` the participant profile, and `Tours` the journey or request. Tracks describe bookable segments within the journey. These inherited names should be read in the context of Carpool’s business model.


## Responsibilities

| Area | Backend behavior |
| --- | --- |
| Identity and profiles | User accounts, authentication, participant preferences, and verification workflows. |
| Journey publication | Receive the itinerary assembled by the frontend, calculate scheduling information, and store journey documents. |
| Discovery | Find journey segments using locations, dates, travel mode, and capacity. |
| Requests and proposals | Match driver journeys to travel requests and record invitations. |
| Reservations | Record temporary selections, create booking documents, and process automatic or approval-based reservations. |
| Parcel delivery | Manage boxes and document envelopes separately from passenger-seat capacity. |
| Cancellation | Update reservation and occupancy state, record cancellation history, and notify participants. |
| Communication | Persist conversations and notifications, and relay real-time events through Socket.IO. |
| Reputation | Store evaluations and update participant rating aggregates. |

## Architecture

```mermaid
flowchart LR
    Web[Carpool frontend] -->|HTTP API| API[Express controllers]
    API --> Models[Mongoose models]
    Models --> DB[(MongoDB)]
    Web <-->|Journey and conversation rooms| Socket[Socket.IO]
    Jobs[Scheduled jobs] --> Models
    API --> Notifications[Email and push notifications]
    Jobs --> Notifications
```

Express routes, Socket.IO, and scheduled tasks run as parts of this backend. The API retains the `/lomodeboa` namespace from its development history.

The original application distributes business behavior across client and server. The frontend assembles itinerary and pricing structures; the backend processes those structures alongside its own search, reservation, and state-transition rules.

## Journey and reservation model

A journey contains an itinerary with multiple bookable segments. Occupancy is associated with a capacity unit and a segment, allowing the model to distinguish a reservation for part of a route from one covering the entire journey.

Passenger places and parcel capacity have separate representations. A booking can be accepted automatically or remain pending until the driver responds.

The reservation flow coordinates several documents:

1. Read availability and record a temporary selection in the journey.
2. Submit the booking through the external-booking controller.
3. Register the corresponding passenger or parcel occupancy and payment record.
4. Create the participant-facing booking and related sales/payout records.
5. Notify participants and process acceptance, rejection, or cancellation.

Occupancy status, booking approval, and financial settlement are distinct concepts. Names such as `Payments`, `Sales`, `Payouts`, or the internal `paid` status should be read as application records, rather than as evidence of a completed transfer through a payment provider. Donations use a separate integration flow.

## Chat and real-time coordination

Conversation content is stored through the HTTP API. Socket.IO then distributes chat events to conversation rooms, allowing participants to receive updates while using the application.

A separate journey-room flow broadcasts seat changes to people viewing the same trip. The socket channel communicates changes; the reservation API and MongoDB documents hold the booking state.

| Event | Role |
| --- | --- |
| `ROOM` | Join the requested journey or conversation room. |
| `SEND_MESSAGE` → `MESSAGE` | Broadcast a journey availability update. |
| `SEND_CHAT` → `CHAT` | Broadcast a conversation update. |

Notification workflows also connect booking activity to email and push delivery. Scheduled jobs handle pending booking responses and evaluation reminders.

## Main documents

```mermaid
flowchart TD
    Users[Users] --> Profiles[Companies_: participant profiles]
    Tours[Tours: journeys and embedded occupancy] --> Profiles
    Tours --> Payments[Payments]
    Bookings[External_Booking: booking and trip snapshot] --> Profiles
    Sales[Sales] --> Bookings
    Payouts[Payouts] --> Bookings
    Messages[Messages] --> Profiles
    Comments[Comments] --> Profiles
```

This is a selected view of declared document references, not a relational schema. Journeys embed route and occupancy data, while booking tickets preserve journey information within the booking document.

## Source guide

| Location | Responsibility |
| --- | --- |
| [`app.js`](app.js) | Express setup, model loading, and route registration. |
| [`server.js`](server.js) | Server startup, Socket.IO events, and scheduled jobs. |
| [`api/routes`](api/routes) | HTTP route declarations. |
| [`api/controllers`](api/controllers) | Journey, booking, profile, and supporting workflows. |
| [`api/controllers/messages`](api/controllers/messages) | Conversations and notification-related behavior. |
| [`api/controllers/externalBooking`](api/controllers/externalBooking) | Booking coordination and related records. |
| [`api/models`](api/models) | MongoDB document schemas and references. |
| [`api/services`](api/services) | Authentication middleware and background services. |

## Detailed documentation

The documents below explain the original product beyond this overview, including rules assembled by the frontend and the adapted transport model.

- [Domain evolution and inherited vocabulary](docs/domain-evolution.md)
- [Backend architecture and responsibility boundaries](docs/architecture.md)
- [Business rules and operational workflows](docs/business-rules.md)
- [Booking lifecycle and state dimensions](docs/booking-lifecycle.md)
- [MongoDB document model](docs/data-model.md)
- [Chat, notifications, and live availability](docs/realtime.md)
- [Informational API reference](docs/api-reference.md)
- [Behavior baseline for future modernization](docs/verification-plan.md)

- [Component diagrams and communication boundaries](docs/component-architecture.md)
- [End-to-end workflow sequence diagrams](docs/workflow-sequences.md)
- [Embedded documents, snapshots, and database references](docs/embedded-documents.md)
- [External integrations and exchanged information](docs/integrations.md)
- [Build and deployment automation](docs/deployment.md)

## Technology

Node.js · Express 4 · MongoDB · Mongoose 5 · Socket.IO 2 · node-cron · Moment Timezone · Firebase Admin · Nodemailer

The repository's `npm start` script launches `server.js` through Nodemon. A reproducible local setup is not yet documented or verified for this historical version.

## Historical baseline

This documentation preserves the original product's structure and business workflows. Future modernization will be described separately, using explicit business specifications, acceptance criteria, and behavior tests to make changes reviewable and to distinguish original development from later AI-assisted improvements.

## Build and deployment automation

The original delivery workflow uses **GitHub Actions and a self-hosted runner** to configure Node.js, prepare runtime tools, copy server-side environment configuration, and launch the backend with **PM2**.

```mermaid
flowchart LR
    Push["Push to main"] --> Runner["GitHub Actions: self-hosted runner"]
    Runner --> Setup["Prepare Node.js and runtime tools"]
    Setup --> Config["Load host environment configuration"]
    Config --> PM2["Start server.js and save PM2 process list"]
```

[Deployment architecture and execution sequence](docs/deployment.md) · [GitHub Actions workflow](.github/workflows/node.js.yml) · [Deployment script](package.json)

The guide explains the existing steps, host prerequisites, and configuration boundaries. Actions is disabled in this public publication copy. The preserved workflow documents historical deployment automation; it does not run automated tests.

## Configuration

See [isolated environment configuration](docs/configuration.md). This historical publication copy contains no working provider credentials.
