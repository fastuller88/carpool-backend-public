# Component architecture and communication boundaries

## System context

```mermaid
flowchart LR
    Driver[Driver] --> Web[Carpool web application]
    Traveler[Traveler or parcel sender] --> Web
    Mobile[Android and iOS WebView clients] --> Web
    Web -->|HTTP JSON| Backend[Carpool backend]
    Web <-->|Socket.IO events| Backend
    Backend --> Mongo[(MongoDB)]
    Web --> Maps[Mapping and route-time providers]
    Web --> PayPhone[PayPhone donation APIs]
    Backend --> Delivery[Email, push, and verification providers]
```

The mobile boxes describe access to the web product, as confirmed by the product author. They do not imply independent mobile booking implementations or completion of a mobile credential review.

## Backend component view

```mermaid
flowchart TB
    HTTP[Express route modules] --> Auth[Authentication and role middleware]
    HTTP --> Public[Public discovery handlers]
    Auth --> Profiles[Accounts and participant profiles]
    Auth --> Publish[Timetable and journey publication]
    Auth --> Offers[Request matching and proposals]
    Auth --> Booking[External booking coordinator]
    Auth --> Responses[Booking response and cancellation]
    Auth --> Messaging[Message and evaluation controllers]
    Public --> Availability[Passenger and parcel availability]
    Booking -->|Internal HTTP registration| Capacity[Passenger or parcel registration]
    Publish --> Models[Mongoose documents]
    Offers --> Models
    Availability --> Models
    Capacity --> Models
    Booking --> Models
    Responses --> Models
    Profiles --> Models
    Messaging --> Models
    Booking --> Notify[Notification helpers]
    Responses --> Notify
    Offers --> Notify
    Jobs[Scheduled jobs] --> Responses
    Jobs --> Notify
    Notify --> Models
    Notify --> Providers[Email and push providers]
    Models --> DB[(MongoDB)]
    Socket[Socket.IO room handlers] <-->|Events| Client[Connected clients]
```

The middleware box summarizes routes that declare authentication; it does not imply that every mounted route passes through the same middleware. The [API reference](api-reference.md) records the route-level declarations individually.

Socket.IO is attached to the same server in `server.js`. The room relay does not itself replace the HTTP controllers that persist chat or reserve capacity. The publication controller retains the inherited timetable vocabulary even when it is creating an individual shared journey.

## Frontend component view

```mermaid
flowchart TB
    Router[Vue Router and navigation guard] --> Publish[Journey wizard]
    Router --> Search[Search and requests]
    Router --> Reserve[Passenger and parcel booking]
    Router --> Profile[Profile and verification]
    Router --> Chat[Chat and notifications]
    Publish <--> Draft[Browser-held route draft]
    Publish --> Builder[Stop combinations, durations, prices, capacity]
    Builder --> HTTP[Axios API clients]
    Search --> HTTP
    Reserve --> HTTP
    Profile --> HTTP
    Chat --> HTTP
    Chat <--> Socket[Socket.IO client]
    Reserve <--> Socket
    Store[Vuex shared state and actions] <--> Router
    Publish --> Maps[Mapping integrations]
```

The wizard performs material business-data construction: it turns ordered stops into segments and assembles the submitted trip. The booking screens also build passenger and amount structures. That is why the backend documentation alone cannot explain all original behavior.

## Calls that cross boundaries

| Origin → destination | Channel | Information exchanged | Responsibility |
| --- | --- | --- | --- |
| Wizard → publication controller | HTTP POST | Profile/timetable IDs, itinerary, date, capacity, prices, modes, comment. | Create a journey from the assembled draft. |
| Search → discovery controller | HTTP POST | Departure/destination, date, passenger count or parcel quantities. | Return matching bookable segments. |
| Booking → availability/selection controllers | HTTP GET/POST | Journey, track, participant/session context, selected units. | Read availability and register temporary selections. |
| Booking → external-booking coordinator | HTTP POST | Participants, journey snapshot, amounts, booking mode and type. | Coordinate booking records. |
| Coordinator → passenger/parcel registration endpoint | Axios HTTP POST | Booking data and supplied bearer context. | Record capacity and payment-related data. |
| Notification screen → response controller | HTTP POST | Journey/booking identifiers, response status, passenger/parcel type. | Apply acceptance or rejection. |
| Chat → message controller | HTTP POST | Conversation, sender/receiver profiles, message and time context. | Persist content and message indicators. |
| Client ↔ Socket.IO | Events | Room identity and chat/seat update payloads. | Notify connected participants. |
| Jobs → domain helpers | In-process calls | Pending bookings or evaluation candidates. | Scheduled state processing and notifications. |

The coordinator's internal HTTP destination is assembled from `url_service` in the submitted data. The reviewed frontend supplies its API endpoint. This is a dependency to document, not evidence that the original system is a collection of independently deployed microservices.

## Startup and deployment boundary

`app.js` loads configuration, models, and routes. `server.js` starts the listener and registers socket handlers and jobs. The repository does not, by itself, establish the number of server instances, reverse-proxy topology, production database layout, or operational delivery guarantees. Such infrastructure is intentionally not invented in these diagrams.

## Source anchors

[Application composition](../app.js) · [Server and scheduled jobs](../server.js) · [Booking coordinator](../api/controllers/externalBooking/lomodeboaBookingController.js) · [Route declarations](../api/routes)

## Reading the diagrams

These diagrams describe responsibilities and control flow found in the original source. They are not a deployment inventory or evidence of successful runtime execution. A sequence arrow represents a call or data dependency, not a transaction, delivery guarantee, or authorization guarantee. Dashed associations in document diagrams represent copied context or logical identifiers, not enforced foreign keys.
