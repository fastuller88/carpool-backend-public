# From Tururuta to Carpool: domain evolution

Carpool grew from Tururuta's transport-management foundation. The product author confirmed that the original bus-oriented implementation was reused and adapted to shared journeys and parcel delivery. The continuity is visible in the vocabulary, schemas, publishing payloads, and reservation controllers.

## Product identity and reuse rationale

Carpool is an independent product, with its own shared-travel and parcel-delivery workflows. Its relationship to Tururuta is one of origin and reuse, rather than membership in the Tururuta–BuscarFly system.

The earlier foundation already represented journeys, route segments, schedules, capacity, and reservations. Reusing those concepts provided a starting point for adapting the business model around individual drivers, passengers, and parcel senders. It allowed the product work to build on existing transport behavior while introducing proposals, booking approval, chat, and reputation. This does not mean every inherited structure was equally suited to the new model; the classifications below distinguish active use, adaptation, and inherited surface.

[Transport Platform](https://github.com/fastuller88/transport-platform) documents the earlier system. This reference provides historical context for Carpool without making that project its parent product.

## The change in operating model

Tururuta organized transport operations around companies, schedules, vehicles, and bookings. Carpool shifts the interaction toward participants: a driver offers a journey, a traveler searches or publishes a request, and a sender can reserve parcel capacity. Offers, conversations, approval decisions, and reputation become part of coordinating the service.

The important distinction is between a reused technical representation and its meaning in the new product. An old name does not imply that its original administrative workflow is still the main user experience.

| Source concept | Carpool meaning | What remains structurally important |
| --- | --- | --- |
| `Users` | Account used to sign in and act through the API. | Credentials, session tokens, account status, role, and a reference to `Companies_`. |
| `Companies_` | Participant profile, including a driver or passenger. | Public identity, preferences, verification state, ratings, currency, and inherited configuration. |
| `Tours` | A dated journey offer or travel request, depending on modality. | Owner/profile, departure, itinerary, segments, capacity, and reservation state. |
| `route` | The itinerary and its generated origin–destination combinations. | Stops, travel-time data, and embedded `tracks`. |
| `track` | A segment a person can search for and reserve. | Its endpoints, departure time/date, prices, and bookable status. |
| `timetable` | An inherited organizational reference still used by publication and discovery. | The publishing flow takes the first profile timetable; search checks timetable activity. It is not safe to call this field unused. |
| `unity` | Capacity representation for the offered journey. | The publishing assistant creates a default unit with the requested number of places. It is not necessarily a selected fleet vehicle. |
| `driver` | Driver information carried by the journey. | The current publishing assistant supplies the participant's name rather than selecting an independent driver-management record. |
| `company` snapshot | Profile information copied into a journey. | Name, address, phone, logo, and domain at construction time. It differs from the `id_company` reference. |
| `External_Booking` | A participant's booking and ticket information. | The original affiliation vocabulary remains in embedded journey information. |
| `Sales` / `Payouts` | Related application records created during booking coordination. | These names alone do not establish that money was transferred. |

## Account identity is not profile identity

`Users.company` references `Companies_`. A login account and a participant profile therefore have different identifiers and responsibilities. Booking entries can reference the account as `seller` and the participant profile as `main_passanger`. Chat sender/receiver references use participant profiles.

Documentation should say **participant profile** when explaining `Companies_`, while retaining the exact collection name when discussing code. Replacing every occurrence of “company” with “user” would erase this distinction.

## An adapted journey, not a renamed bus record

The publication assistant collects trip-specific choices, constructs a default unit, derives route segments, and submits a single journey in an array. The backend assigns identifiers and computes segment departure dates and times using accumulated durations. Fields such as `automatic_booking`, `modal_tour`, `modal_meeting`, `money_seat`, `money_package`, and `offers` express the newer model.

The source spellings `passangers`, `passangers-user`, and related modality strings are retained here as implementation vocabulary, not corrected API names.

## Classifying inherited fields

Use four categories when reading or preparing a migration:

1. **Actively used:** a field is read or written in a traced product flow.
2. **Adapted/defaulted:** the structure is retained but the current flow fills it with simplified data.
3. **Inherited surface:** schemas, routes, or screens exist, but their role in the current product needs separate confirmation.
4. **No consumer identified:** no use was found within the reviewed scope; this is evidence to investigate, not permission to delete.

| Field or structure | Classification in the reviewed flow | Evidence and interpretation |
| --- | --- | --- |
| `id_company` | Actively used | Resolves ownership/profile context during publication and other operations. |
| `id_timetable` / `timetables` | Actively used, inherited organization | Publication submits `company.timetables[0]._id`; discovery considers timetable activity. |
| `unity.number` / `unity.seats` | Adapted/defaulted | The assistant creates a `default` unit and stores capacity in its seats structure. |
| `driver` | Adapted/defaulted | Filled from the profile name by the publishing assistant. |
| `overbooking` | Defaulted in publication | The assistant explicitly submits `false`; that does not prove every backend reference is unused. |
| `prices.name` | Defaulted in publication | The tour receives a default price descriptor while segment prices carry the detailed values. |
| `automatic_booking` | Actively used | Determines whether the reservation is valid automatically or awaits a response. |
| `seats`, `boxes`, `folders` | Actively used | Separate units of occupancy, each with segment booking entries. |
| Profile `routes`, `transports`, `drivers`, `templates` | Inherited surface | Still declared in the model; the traced publication wizard constructs its journey directly. Complete removal requires a wider consumer audit. |
| `shipments` | Inherited surface | Declared alongside `boxes` and `folders`; not interchangeable with the traced parcel-booking flow. |
| `legal_name`, `web_shop`, `accounting` | Inherited surface | Present in the profile schema; no claim is made that their original administrative purpose is central to the current experience. |

## Why this matters for the next version

The original implementation captures transport-domain knowledge: partial journeys, capacity, meeting arrangements, participant approval, and communication. A modernization should preserve those meanings while making their boundaries explicit. This document records the historical model; it does not propose deleting fields or changing behavior in this version.

## Source anchors

[lomodeboaTimeTableModel.js](../api/models/lomodeboaTimeTableModel.js) · [lomodeboaCompanyModel.js](../api/models/lomodeboaCompanyModel.js) · [lomodeboaUserModel.js](../api/models/lomodeboaUserModel.js)

This document describes the original implementation through static source review. “Observed” means a read, write, or transition was traced in the reviewed code; it does not mean the application was executed. A schema field without an identified consumer is not automatically obsolete. Future behavior specifications and improvements belong to a separate modernization stage.
