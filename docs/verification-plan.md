# Behavior baseline for a future modernization

These scenarios are proposed acceptance criteria, not tests already executed against the original application. Their purpose is to preserve domain behavior before changing implementation boundaries.

| Scenario | Behavior to specify and verify |
| --- | --- |
| Account versus profile | Session/account identifiers and participant-profile identifiers are not interchangeable. |
| A → B → C itinerary | Search and booking distinguish adjacent segments from overlapping segments. |
| Last available place | Concurrent requests produce a consistent capacity result. |
| Automatic reservation | The participant sees the appropriate valid booking without a manual response step. |
| Approval-based reservation | Pending state, response actions, and capacity policy are explicit. |
| Temporary selection expires | Availability and the visible timer converge on an agreed expiration policy. |
| Driver rejects / traveler cancels | Booking, capacity, notifications, and participant history remain consistent. |
| Parcel booking | Box and envelope capacities are independent from passenger seats. |
| Driver proposal | Matching and invitations do not themselves imply confirmed occupancy. |
| Saved chat and reconnect | Persisted content remains available after reconnecting; live updates do not duplicate it. |
| Notification action | Accept/reject operates on the current reservation state, not only the displayed card. |
| Journey crosses midnight | Segment dates and departure times remain coherent across timezones/day changes. |
| Partial infrastructure failure | An interrupted multi-document operation has a defined recovery outcome. |
| Reputation | Evaluator/evaluated identity and duplicate-evaluation policy are explicit. |

## Questions to settle before treating this as a specification

- How long should a temporary selection be visible to the participant and held by the server?
- What capacity should remain occupied while driver approval is pending?
- How does accepting a driver proposal lead into the reservation process?
- Which inherited administrative features remain part of the intended scope?
- What, if any, external financial settlement belongs to journey booking rather than donations?

The original documentation should preserve observed behavior while keeping these unresolved policy choices explicit. Private security findings remain outside the public product narrative.
