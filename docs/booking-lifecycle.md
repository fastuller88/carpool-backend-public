# Booking lifecycle and state dimensions

## Three different questions

A reservation answers three questions that must not be collapsed into one status:

| Dimension | Question | Representation |
| --- | --- | --- |
| Capacity occupancy | Is this place/parcel unit temporarily selected or associated with a booking? | Entries in the journey's `booking_tracks`, including `checking` and `paid`. |
| Driver response | Has the participant's request been accepted, rejected, or cancelled? | `req_status` and response-processing operations. |
| Booking document | Is the participant-facing booking pending, valid, or terminated? | `External_Booking.status` and related documents. |

Financial settlement is a further concern. An internal `paid` value or a document called `Payments` does not independently demonstrate a payment-provider transaction. The reservation helper `tryPay` resolves with a success result; the separate donation flow contains the PayPhone integration.

## Sequence traced from the frontend

```mermaid
sequenceDiagram
    participant W as Booking interface
    participant A as Availability controller
    participant E as Booking coordinator
    participant M as MongoDB documents
    W->>A: Request places for journey and track
    W->>A: Register temporary selections
    A->>M: Update Tours occupancy
    W->>E: Submit participants and booking data
    E->>E: Check prior bookings and overlap
    E->>A: Internal HTTP passenger or parcel registration
    A->>M: Occupancy and Payments
    E->>M: External_Booking, Sales, Payouts
    E-->>W: Booking response
```

This diagram shows responsibilities and ordering in the code. It does not imply an atomic transaction across those writes.

## Temporary selection

The interface reads seat availability, chooses the requested places, and submits a `checking` selection with participant/session context. The backend assigns ticket-related identifiers and an expiration value. Availability reads also participate in clearing expired selections; they are not merely static reads of a seat map.

The server's configured retention interval is ten minutes. Client-side timeout behavior is tracked separately in the frontend documentation; a migration needs one explicitly agreed user-facing policy rather than treating the current settings as an already unified contract.

## Automatic versus approval-based booking

The automatic path creates a valid participant booking. The manual path produces a pending booking and a notification for the driver. The notification interface submits the response through `external/responserequestbooking`.

Response processing updates the external booking, related records, and the journey's occupied units. The same coordination supports passenger and parcel requests. Occupancy may already use the internal `paid` status while a driver's response is still pending.

## Cancellation and expiration

Cancellation is an explicit participant operation. Unanswered-request expiration is a scheduled operation. Both affect reservation state and notify the participants, but they have different triggers and history semantics.

Do not infer a refund from a cancellation status. A future settlement design must define its own relationship to booking termination.

## Reading record identifiers

- Journey ID identifies the offered or requested trip.
- Track ID/name identifies the segment within its itinerary.
- Seat/unit number identifies capacity within the journey.
- Ticket identifiers identify individual booking entries.
- Booking ID links participant-facing and related records.
- Account ID and profile ID are distinct, as described in [domain evolution](domain-evolution.md).

## Source anchors

[Reservation coordinator](../api/controllers/externalBooking/lomodeboaBookingController.js) · [Seat booking](../api/controllers/lomodeboaHorarioListController.js) · [Cancellation](../api/controllers/cancellations/lomodeboaCancellationsController.js)

This document describes the original implementation through static source review. “Observed” means a read, write, or transition was traced in the reviewed code; it does not mean the application was executed. A schema field without an identified consumer is not automatically obsolete. Future behavior specifications and improvements belong to a separate modernization stage.
