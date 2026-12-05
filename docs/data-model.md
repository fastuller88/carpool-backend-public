# MongoDB document model

The model combines references, embedded documents, and copied journey/profile context. It should not be described as a conventional relational schema with enforced foreign keys.

```mermaid
flowchart TD
    U[Users] --> P[Companies_: participant profile]
    T[Tours] --> P
    T --> Pay[Payments]
    T --> T
    E[External_Booking] --> P
    S[Sales] --> E
    O[Payouts] --> E
    S --> P
    O --> P
    M[Messages] --> P
    C[Comments] --> P
    X[Cancellation and Donate] --> P
```

Arrows summarize selected declared references. They omit some nested references and do not imply referential-integrity enforcement.

## Identity and participant profile

`Users` contains account identity, credentials/session state, account status, role, notification subscriptions, and the `company` reference. `Companies_` contains the participant identity used in product interactions: name, biography, driver flag, preferences, verification states, ratings, currency, contact structures, and activity summaries.

The profile also retains transport-management structures. See [domain evolution](domain-evolution.md) for their classification; their presence alone is not evidence of use in the current interface.

## Journey structure

| Group | Fields / structures | Meaning |
| --- | --- | --- |
| Ownership | `id_company`, `company` | Profile reference and copied summary. |
| Schedule | `id_timetable`, `date`, `shortdate`, `departure`, `lead` | Inherited grouping, journey date/time, and lead-time context. |
| Lifecycle | `active`, `cancelled` | Availability/lifecycle controls. |
| Product choices | `modal_tour`, `modal_meeting`, `automatic_booking`, `comment` | Journey/request mode, meeting arrangement, approval preference, description. |
| Pricing | `prices`, `money_seat`, `money_package`, track prices | Tour-level descriptor, money-related choices, and segment pricing structures. |
| Route | `route` containing tracks | Itinerary and bookable origin–destination combinations. |
| Capacity | `unity`, `packages`, `seats`, `boxes`, `folders` | Offered capacity and occupied units. |
| Proposals | `offers.max_offers`, `offers.accepted`, `offers.invitations` | Invitations between a travel request and offered journeys. |

## Occupancy structure

Each seat/parcel unit contains a number and a list of `booking_tracks`. A booking-track entry includes track/name, status, request status, expiration, dates, ticket/booking identifiers, account/profile references, passenger data, and payment summaries.

This is why a model diagram with only `User → Booking → Trip` is insufficient: the availability decision also depends on an embedded segment-specific occupancy structure inside the trip.

## Booking and related records

`External_Booking` is the participant-facing booking document. Its tickets carry journey and affiliation context as nested data. `Sales` and `Payouts` refer to that document and participant profiles. `Payments` is a related internal record; it should not be used as a synonym for external financial settlement.

Copied data can preserve the context of a booking. It also means a later profile or journey change is not automatically reflected in every copy. A future migration needs an explicit distinction between historical snapshots and references to current data.

## Conversation structure

`Messages.sender` and `Messages.receiver` reference profiles. The document carries trip context, an optional booking string, message type/subtype, read state, and a `content` array. Each content entry contains its own sender, receiver, body, title, date, and identifier.

The `booking` property is a string in the reviewed schema; it must not be drawn as a declared Mongoose reference to `External_Booking`. Trip context also contains string identifiers rather than a universal reference relation.

## Other domain records

`Comments` records evaluations between profiles. `Cancellation` records participant cancellation history. `Donate` records contributions. Place documents support route discovery and location-related behavior.

## Source anchors

[Account](../api/models/lomodeboaUserModel.js) · [Profile](../api/models/lomodeboaCompanyModel.js) · [Journey](../api/models/lomodeboaTimeTableModel.js) · [Booking](../api/models/externalBooking/lomodeboaBookingModel.js) · [Messages](../api/models/messages/lomodeboaMessagesModel.js)

This document describes the original implementation through static source review. “Observed” means a read, write, or transition was traced in the reviewed code; it does not mean the application was executed. A schema field without an identified consumer is not automatically obsolete. Future behavior specifications and improvements belong to a separate modernization stage.

## Embedded structures and reference semantics

See [embedded documents and snapshots](embedded-documents.md) for the journey, occupancy, ticket, and conversation aggregates, and for distinctions between declared references and logical identifiers.
