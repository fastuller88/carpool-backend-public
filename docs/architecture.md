# Backend architecture and responsibility boundaries

## Runtime components

`app.js` configures Express, registers models, and mounts API route modules. `server.js` starts the HTTP listener, attaches Socket.IO, and registers scheduled jobs. Mongoose connects application documents to MongoDB. These are parts of one backend, not evidence of independently deployed microservices.

```mermaid
flowchart LR
    Web[Vue frontend] --> Routes[Express routes]
    Routes --> Controllers[Domain controllers]
    Controllers --> Models[Mongoose documents]
    Models --> Mongo[(MongoDB)]
    Web <-->|Events| Socket[Socket.IO on server]
    Jobs[Scheduled jobs] --> Controllers
    Controllers --> Delivery[Email and push delivery]
```

## Responsibilities by boundary

| Boundary | Responsibilities observed |
| --- | --- |
| Frontend → publication | Stops, route combinations, durations, prices, capacity, meeting conditions, and booking mode are assembled before submission. |
| Backend → journey documents | Resolve profile context, assign identifiers, derive segment departure/arrival timing, and persist journeys. |
| Backend → discovery | Select route/date/mode candidates, evaluate schedule activity and capacity, and return bookable segments. |
| Backend → reservations | Maintain occupancy, create booking-related records, propagate responses and cancellations, and notify participants. |
| HTTP → chat storage | Persist conversation content and update message indicators. |
| Socket → client updates | Relay journey availability and conversation events to rooms. |
| Scheduled jobs | Process unanswered requests and send evaluation reminders. |

## Booking coordination across controllers

The external-booking controller receives the booking submitted by the web application. It checks existing bookings and temporal overlap, then calls a passenger-seat or parcel booking endpoint using Axios. The destination is assembled from the service URL in the submitted data; the reviewed frontend supplies its API endpoint.

That internal HTTP hop is a coordination mechanism in this implementation. It is not sufficient evidence of a separate payment service or independently deployed affiliated-company system.

The controller subsequently creates the participant booking and associated sales/payout records. Read the sequence together with [booking states](booking-lifecycle.md); a single business operation crosses several document types.

## Authentication vocabulary

The main authentication middleware reads a bearer token, checks its validity and account status, checks the route's allowed roles, and sets the request user. Public discovery endpoints are intentionally distinct from authenticated participant actions.

The role name `administrator` is also used by the ordinary registration flow. In the product vocabulary it must not automatically be interpreted as platform-wide administrative authority. Account identity, route role, and ownership of a journey are separate concepts.

## Source map

- [Application setup](../app.js)
- [HTTP, socket, and scheduled-job runtime](../server.js)
- [Routes](../api/routes)
- [Controllers](../api/controllers)
- [Models](../api/models)
- [Authentication middleware](../api/services/middleware.js)
- [Booking coordinator](../api/controllers/externalBooking/lomodeboaBookingController.js)

This document describes the original implementation through static source review. “Observed” means a read, write, or transition was traced in the reviewed code; it does not mean the application was executed. A schema field without an identified consumer is not automatically obsolete. Future behavior specifications and improvements belong to a separate modernization stage.

## Detailed views

[Component diagrams](component-architecture.md) · [Workflow sequences](workflow-sequences.md) · [External integrations](integrations.md)
