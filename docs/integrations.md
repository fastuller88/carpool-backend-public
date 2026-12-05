# Integration and communication inventory

This inventory describes calls found in source. Provider availability, credential validity, and delivery were not tested. It intentionally contains no real keys, service-account material, personal payloads, or deploy-specific URLs.

| Integration | Initiator | Information sent | Result used by the product |
| --- | --- | --- | --- |
| Backend REST API | Vue/Axios clients | Search criteria, trip drafts, participant and reservation context. | Persistent product state and query results. |
| Socket.IO | Browser and backend room handlers | Room IDs and chat/availability update payloads. | Live interface updates. |
| Mapping / route matrices | Browser publishing and location components | Location coordinates and route points. | Route display and travel durations used in journey construction. |
| Place lookup / geocoding | Location-selection components | Typed location query and location context. | Candidate places and selected stop information. |
| Country lookup | Registration interface | Country search term. | Country-related profile input. |
| PayPhone Prepare / Confirm | Donation interface | Donation/payment-flow context. | Donation-flow result before contribution registration. |
| Firebase push | Backend notification helpers | Device-registration context and notification payload. | Push delivery attempt. |
| SMTP/email | Backend mail/notification helpers | Destination and contextual notification content. | Email delivery attempt. |
| Phone verification | Backend SMS-related controller | Phone and verification-request context. | Phone validation workflow. |
| MongoDB | Backend Mongoose models | Domain queries and document updates. | Stored profiles, journeys, occupancy, bookings, and messages. |

## Donation boundary

```mermaid
sequenceDiagram
    participant U as Donation interface
    participant P as PayPhone
    participant A as Backend donation controller
    participant DB as MongoDB
    U->>P: Prepare donation payment flow
    P-->>U: Provider flow response
    U->>P: Confirm provider result
    P-->>U: Confirmation status
    U->>A: Register contribution data
    A->>DB: Store Donate and update contribution ranking
```

This is separate from journey booking. The diagram describes the client-driven flow; it does not assert independent backend verification of the provider transaction or generalize donations into a ticket-payment gateway.

## Identity across channels

The HTTP middleware uses account/session context, while chat and many booking payloads carry participant profile IDs. Socket room identifiers identify a journey or conversation. These identifiers serve different purposes and should not be substituted for each other in a new API specification.

The notification channel adds another distinction: a profile is not a device token or email address. Delivery information is selected from account/profile context and passed to a provider; a successful business operation and successful notification delivery are separate outcomes.

## Configuration and local operation

These guides do not reproduce the original provider configuration. The private publication review handles credential inventory, history sanitization, and examples. A reproducible development environment requires separately validated configuration, provider substitutes where appropriate, and explicit agreement about whether notifications and scheduled jobs run during local testing.

## Source anchors

[Messaging and verification controllers](../api/controllers/messages) · [Mail service](../api/services/mail.js) · [Donation controller](../api/controllers/donate/lomodeboaDonateController.js) · [Server event handlers](../server.js)

## Reading the diagrams

These diagrams describe responsibilities and control flow found in the original source. They are not a deployment inventory or evidence of successful runtime execution. A sequence arrow represents a call or data dependency, not a transaction, delivery guarantee, or authorization guarantee. Dashed associations in document diagrams represent copied context or logical identifiers, not enforced foreign keys.
