# Business rules and operational workflows

## 1. Publishing a journey

The owner profile is selected through `companyId`. The publication payload contains a timetable identifier, itinerary, unit capacity, price structures, date/time, and the choices collected by the assistant. `configTours` derives each track's departure from the journey's departure plus accumulated travel time. It adjusts the date when that calculation crosses a day boundary and assigns identifiers before insertion.

The inserted document includes both the live profile reference (`id_company`) and a copied profile summary (`company`). These have different roles: resolving current profile data versus carrying journey context.

## 2. Offered journeys and travel requests

Modality differentiates passenger journeys, parcel journeys, mixed journeys, and participant requests. The same `Tours` collection therefore holds more than one kind of product object. Do not treat every tour as a driver's available car journey without reading `modal_tour`.

Driver proposals are stored under the request's offers structure. Matching considers origin/destination cities and countries, modality, future availability, timetable status, and relevant capacity. The match-selection helper picks the closest departure by absolute time difference. A match is therefore not necessarily an identical departure date and time.

Proposal creation checks whether the request already has an accepted offer, limits invitations, and prevents repeat invitations from the same offered journey. The configured invitation limit is six in the reviewed implementation. The request/proposal lifecycle must be distinguished from the explicitly routed accept/reject lifecycle of a booking.

## 3. Discovering a bookable segment

The passenger search controller filters candidate journeys and then examines their tracks. Relevant conditions include the requested date, locations, modality, cancellation state, timetable activity, whether the track is bookable, departure timing, and requested capacity.

The result is a segment within a journey, not necessarily the whole journey. The frontend applies further result filters after receiving the response.

## 4. Capacity by segment

A seat contains `booking_tracks`. Each entry describes occupancy associated with a segment and includes status, participant context, and booking/ticket identifiers. The intended domain distinction is that the same place can serve non-overlapping parts of an itinerary.

For A → B → C, a reservation from A to C intersects both smaller segments, whereas A → B and B → C represent adjacent uses. The original code uses route/stop representations in its availability calculations; this documentation does not claim that the implementation has been verified against every overlap case.

Boxes and document envelopes have their own capacity collections. They are not simply additional passenger types sharing the same seat count.

## 5. Reservation modes

Automatic booking and driver-approved booking share the reservation machinery. Their difference is the response requirement: an automatically accepted reservation becomes valid, while an approval-based reservation remains pending until the driver responds or another transition applies.

The frontend supplies the automatic-booking choice with the booking data. Reading only the backend route signature would miss part of how this decision enters the original flow.

## 6. Response windows

The unanswered-booking job applies a policy based on the interval between booking and departure. With at least 24 hours of anticipation, the response window is 12 hours; otherwise it is half the remaining interval. The job is scheduled at minute 5 of each hour. This describes the configured policy and schedule, not a guarantee that a response changes at the exact deadline.

## 7. Cancellation and participant history

A booking cancellation updates the external booking and the associated capacity entries. It also creates cancellation history, updates profile summaries, and triggers notifications. Trip cancellation is a separate operation affecting the journey and its associated reservations.

The profile contains different cancellation summaries for driver and passenger roles, and distinguishes passengers from parcel categories. Those summaries are part of the product's participant history rather than fleet-administration data.

## 8. Reputation and contributions

Evaluations create comment/rating records and update profile aggregates. Participant and driver ratings are represented separately. Evaluation-reminder jobs are scheduled at 08:00 and 20:00 in `America/Lima`.

Donations are another independent flow: the frontend interacts with PayPhone and submits the resulting contribution data to the backend. Contribution ranking is separate from participant and driver evaluation.

## Evidence

- [Publication](../api/controllers/lomodeboaTimeTableController.js)
- [Passenger search and capacity](../api/controllers/lomodeboaHorarioListController.js)
- [Parcel search and booking](../api/controllers/lomodeboaPackagesController.js)
- [Offer matching](../api/controllers/offer/lomodeboaOfferController.js)
- [Proposal rules](../api/controllers/offer/lomodeboaOfferValidationsController.js)
- [Cancellation](../api/controllers/cancellations/lomodeboaCancellationsController.js)
- [Ratings](../api/controllers/ratings/lomodeboaRatingsController.js)
- [Unanswered-booking job](../api/services/jobBookingCancel.js)

This document describes the original implementation through static source review. “Observed” means a read, write, or transition was traced in the reviewed code; it does not mean the application was executed. A schema field without an identified consumer is not automatically obsolete. Future behavior specifications and improvements belong to a separate modernization stage.
