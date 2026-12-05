# Embedded documents, snapshots, and reference semantics

## Journey aggregate

```mermaid
flowchart TB
    Tour[Tours document] --> Route[route object]
    Route --> Tracks[tracks: bookable segments]
    Tracks --> Timing[Endpoint, timing and price data]
    Tour --> Units[seats / boxes / folders arrays]
    Units --> Unit[Unit number and identifier]
    Unit --> Entries[booking_tracks array]
    Entries --> State[status / req_status / expiry]
    Entries --> Identity[seller / main_passanger references]
    Entries --> Pay[Embedded payment summaries]
    Tour --> Offers[offers object]
    Offers --> Invitations[invitations array]
    Invitations --> Offered[Offered tour and profile references]
    Tour --> Snapshot[company copied summary]
    Tour --> Owner[id_company profile reference]
```

Solid containment arrows in this diagram mean **nested data**, except boxes explicitly labeled as references. `route`, `unity`, `driver`, and several related objects are loosely declared in the schema; their meaning is also established by the values constructed and consumed in controllers and the frontend. This is not a claim that each illustrated field has a strictly typed nested Mongoose schema.

| Nested unit | Key contents | Consumer purpose |
| --- | --- | --- |
| `route.tracks` | Endpoints, intermediate path, date/time, prices, bookable flag. | Segment search, display, and overlap/capacity context. |
| `seats[]`, `boxes[]`, `folders[]` | Unit number and `booking_tracks[]`. | Occupancy per unit and journey segment. |
| `booking_tracks[]` | Status, response status, code, expiry, ticket/booking identifiers, account/profile context. | Temporary selection, booking, response, and cancellation. |
| `booking_tracks[].payments[]` | Payment reference, booking ID, channel, total, status. | Embedded summary linked to internal payment records. |
| `offers.invitations[]` | Profile and offered-tour references, track description, departure/date, comment, status. | Proposals attached to a requested journey. |
| `company` | Copied name/address/phone/logo/domain summary. | Journey-facing profile context without resolving every field live. |

## Booking aggregate and related documents

```mermaid
flowchart TB
    Booking[External_Booking] --> Client[client object]
    Client --> ProfileRef[company profile reference]
    Booking --> Tickets[tickets array]
    Tickets --> Passenger[Passenger or parcel details]
    Tickets --> Affiliate[company_affiliate context]
    Affiliate --> Trip[tour snapshot]
    Trip -.-> Tour[Original Tours document]
    Booking --> Amounts[Amounts, currency, payment-method context]
    Sales[Sales] -->|booking reference| Booking
    Payouts[Payouts] -->|booking reference| Booking
```

The dashed trip association represents copied identifiers/context, not a declared reference to `Tours` on every nested field. In `Payouts`, `booking` is a reference to `External_Booking`, while `tour` is a string. This distinction matters when describing database relations.

The booking model file declares `tickets` using an initially empty schema placeholder before the later ticket-schema definition. The aggregate above follows both the declared file structure and the ticket objects written by the controller. It must not be presented as proof that all later-declared ticket fields are enforced by Mongoose. Schema enforcement should be verified separately when establishing the migration baseline.

## Message aggregate

```mermaid
flowchart TB
    Message[Messages document] --> Participants[sender / receiver profile references]
    Message --> Context[tour and tour_user context]
    Message --> BookingID[booking string identifier]
    Message --> Type[type / subtype / read status]
    Message --> Content[content array]
    Content --> Entry[ID, title, body, date]
    Content --> Senders[Per-entry sender / receiver references]
```

A conversation is not one database document per text bubble in the reviewed model: messages contain a `content` array. The document's type/subtype and trip context also support actionable notifications. The booking string is a logical link, not a declared `ref`.

## Relationship inventory

| Connection | Representation | Interpretation |
| --- | --- | --- |
| `Users.company` → `Companies_` | Mongoose ObjectId reference. | Account points to participant profile. |
| `Tours.id_company` → `Companies_` | Mongoose ObjectId reference. | Journey/request owner profile. |
| Occupancy `seller` → `Users` | Mongoose ObjectId reference. | Account context of the operation. |
| Occupancy `main_passanger` → `Companies_` | Mongoose ObjectId reference. | Main participant profile. |
| Invitation `tour` → `Tours` | Mongoose ObjectId reference. | Journey proposed to a request. |
| `Tours.company` | Embedded object. | Copied profile summary. |
| `Tours.id_timetable` | ObjectId without a model `ref`. | Inherited profile-timetable association. |
| Booking `client.company` → `Companies_` | Mongoose ObjectId reference. | Booking participant. |
| `Sales.booking`, `Payouts.booking` → `External_Booking` | Mongoose ObjectId references. | Related records point to the booking document. |
| `Messages.booking` | String. | Logical booking context, not a declared foreign key. |
| Message `tour.id`, `tour_user.id` | Strings inside embedded context. | Journey/request identity for notifications. |

MongoDB references do not enforce relational foreign keys. No one-to-one cardinality is asserted for account/profile ownership merely because one document contains one reference. Copies and references can also diverge over time; this documentation records their different purposes rather than assuming automatic synchronization.

## Source anchors

[Journey schema](../api/models/lomodeboaTimeTableModel.js) · [Booking schema](../api/models/externalBooking/lomodeboaBookingModel.js) · [Payout schema](../api/models/externalBooking/lomodeboaPayoutsModel.js) · [Message schema](../api/models/messages/lomodeboaMessagesModel.js) · [Booking writer](../api/controllers/externalBooking/lomodeboaBookingController.js)

## Reading the diagrams

These diagrams describe responsibilities and control flow found in the original source. They are not a deployment inventory or evidence of successful runtime execution. A sequence arrow represents a call or data dependency, not a transaction, delivery guarantee, or authorization guarantee. Dashed associations in document diagrams represent copied context or logical identifiers, not enforced foreign keys.
