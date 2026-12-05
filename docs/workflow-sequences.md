# End-to-end workflow sequences

The participants below are logical code responsibilities. Several backend participants run in the same process. API paths omit the shared `/lomodeboa` prefix for readability. See the API inventory for literal method/path declarations.

## 1. Publish a shared journey

```mermaid
sequenceDiagram
    actor D as Driver
    participant W as Journey wizard
    participant M as Mapping service
    participant P as Publication controller
    participant DB as MongoDB
    D->>W: Enter locations, stops, date, capacity and preferences
    W->>M: Request route durations
    M-->>W: Route-time data
    W->>W: Generate segments and price structures
    W->>W: Build default unit and journey payload
    W->>P: POST admin/timetable/tour/one/insert
    P->>DB: Resolve participant profile
    P->>P: Assign IDs and derive segment dates/times
    P->>DB: Insert Tours and update supporting records
    P-->>W: Saved journey response
    W-->>D: Publication result
```

The final wizard screen supplies `companyId`, the profile's first timetable identifier, the journey array, stops, booking mode, meeting mode, money-related choices, and parcel configuration. The backend derives timing from the supplied itinerary; the diagram does not imply it reconstructs the entire route from raw locations.

## 2. Search for a passenger journey or parcel capacity

```mermaid
sequenceDiagram
    actor U as Participant
    participant W as Search interface
    participant S as Discovery controller
    participant DB as MongoDB
    U->>W: Choose route, date and quantity
    alt Passenger search
        W->>S: POST schedule/find
    else Parcel search
        W->>S: POST schedule/packages/find
    end
    S->>DB: Query candidate journeys and profile context
    S->>S: Evaluate tracks, schedule, departure and capacity
    S-->>W: Matching segments
    W->>W: Apply presentation filters
    W-->>U: Search results
```

The searchable unit is a segment of a journey. Public discovery is a deliberate product entry point and should not be described as requiring a participant token simply because booking later requires account context.

## 3. Propose an offered journey to a travel request

```mermaid
sequenceDiagram
    actor D as Driver
    participant W as Offer interface
    participant Match as Match controller
    participant Offer as Proposal controller
    participant DB as Tours
    participant N as Notification helpers
    W->>Match: Request matching offered trips
    Match->>DB: Read candidates for the requested route
    Match->>Match: Filter and select closest departure
    Match-->>W: Matching trip data
    D->>W: Submit proposal and comment
    W->>Offer: POST newoffer
    Offer->>DB: Load requested tour and invitations
    alt Already accepted, invitation limit or duplicate
        Offer-->>W: Domain response code
    else Proposal can be added
        Offer->>DB: Append pending invitation
        Offer->>N: Notify both participants
        Offer-->>W: Proposal recorded
    end
```

This sequence ends at a recorded proposal. The source contains an `acceptOffer` helper, but a complete invoked acceptance path was not established by the cross-read. It is not drawn as a verified transition into a confirmed booking. The routed booking-response sequence below is a different mechanism.

## 4. Reserve parcel capacity

```mermaid
sequenceDiagram
    actor S as Parcel sender
    participant W as Parcel booking screen
    participant E as External booking coordinator
    participant P as Parcel registration controller
    participant DB as MongoDB
    participant N as Notifications
    S->>W: Choose quantities and parcel/receiver details
    W->>E: POST external/booking, typeBooking packages
    E->>E: Prior-booking and overlap checks
    E->>P: Internal HTTP admin/booking/pay/packages
    P->>DB: Register parcel occupancy and payment-related data
    P-->>E: Registration result
    E->>DB: Create External_Booking, Sales and Payouts
    E->>N: Notify according to automatic or manual mode
    E-->>W: Booking result
```

Boxes and envelopes use separate embedded capacity collections. The sequence summarizes the final coordination after the screen has gathered availability and parcel details; it does not claim that every UI preparation step is identical to passenger-seat selection. No external money transfer is implied by the internal endpoint name `pay`.

## 5. Accept or reject a pending reservation

```mermaid
sequenceDiagram
    actor D as Driver or requesting participant
    participant W as Notification interface
    participant R as Response controller
    participant DB as MongoDB
    participant N as Notifications
    D->>W: Respond to pending booking
    W->>R: POST external/responserequestbooking
    R->>R: Check current request status
    alt Request is no longer unanswered
        R-->>W: Existing-status/error response
    else Request is unanswered
        R->>DB: Update External_Booking
        R->>DB: Update Payments and Payouts
        alt Passenger booking
            R->>DB: Update seat booking entries
        else Parcel booking
            R->>DB: Update boxes and folders
        end
        R->>N: Send acceptance or rejection notifications
        R-->>W: Response result
    end
```

`ok`, `reject`, and `reject-client` distinguish response intent in the input. The implementation records who initiated the rejection and normalizes the status used by subsequent updates. The response is propagated across documents; the diagram does not represent a single database transaction.

## 6. Cancel an existing booking

```mermaid
sequenceDiagram
    actor U as Participant
    participant W as Booking management interface
    participant C as Cancellation controller
    participant DB as MongoDB
    participant N as Notifications
    U->>W: Cancel reservation
    W->>C: Submit journey and booking identifiers
    C->>DB: Set External_Booking status cancelled
    C->>DB: Set matching seat/box/folder entries cancelled
    C->>DB: Read trip and participant context
    C->>DB: Record cancellation and update profile summaries
    C->>N: Notify affected participants
    C-->>W: Cancellation result
```

Trip cancellation is a separate controller flow: it changes the journey and processes affected reservations. It must not be confused with removing one participant's booking. Neither operation, by its name alone, establishes a refund workflow.

## 7. Process unanswered bookings and request evaluations

```mermaid
sequenceDiagram
    participant Cron as Scheduler
    participant Job as Booking timeout job
    participant DB as MongoDB
    participant R as Automatic rejection helper
    participant N as Notifications
    Cron->>Job: At minute 5 of each hour
    Job->>DB: Select pending booking candidates
    loop Candidate bookings
        Job->>Job: Calculate response deadline
        opt Deadline reached
            Job->>R: Process automatic rejection
            R->>DB: Apply booking-state updates
            Job->>N: Notify participants
        end
    end
```

The response policy uses 12 hours when the original booking is at least 24 hours before departure; otherwise it uses half the remaining interval. Scheduler frequency and policy deadline are separate concepts. The source uses asynchronous helpers; this diagram does not promise completion before the next candidate is examined.

A separate evaluation job runs at 08:00 and 20:00 in `America/Lima`. It selects eligible completed-time-context bookings and creates evaluation notifications. Its selection logic must be read independently from the timeout job.

## Other sequences

The persisted chat and room-event sequence is documented in [Chat and real-time communication](realtime.md). Passenger reservation and its state dimensions are covered in the booking documentation. These diagrams deliberately separate occupancy, driver response, notifications, and settlement.

## Source anchors

- [Publication](../api/controllers/lomodeboaTimeTableController.js)
- [Passenger search and reservations](../api/controllers/lomodeboaHorarioListController.js)
- [Parcel operations](../api/controllers/lomodeboaPackagesController.js)
- [Offer matching](../api/controllers/offer/lomodeboaOfferController.js)
- [Proposal recording](../api/controllers/offer/lomodeboaOfferValidationsController.js)
- [Booking coordination and responses](../api/controllers/externalBooking/lomodeboaBookingController.js)
- [Cancellation](../api/controllers/cancellations/lomodeboaCancellationsController.js)
- [Booking timeout job](../api/services/jobBookingCancel.js)
- [Evaluation job](../api/services/jobEvalRequest.js)

## Reading the diagrams

These diagrams describe responsibilities and control flow found in the original source. They are not a deployment inventory or evidence of successful runtime execution. A sequence arrow represents a call or data dependency, not a transaction, delivery guarantee, or authorization guarantee. Dashed associations in document diagrams represent copied context or logical identifiers, not enforced foreign keys.
