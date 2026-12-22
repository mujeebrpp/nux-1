# Resource Allocation

## Resources seeded (configurable)

- Lap pools x2 (1m x 1m x 20m)
- Kids pools x3 (1m x 0.5m x 6m)
- Open gym
- Training spaces
- Yoga spaces
- Cafe tables x5 (6 seats/table, 30 seats total)
- Farm experiences: hydroponic ginger, sweet potato, leafy vegetable, farm visits, hydroponics training

## Resource fields

Name, code, category, location, facility, capacity, quantity, operating status, availability, maintenance status, configuration (editable dimensions), effective dates.

## Resource groups

Multiple resources can be grouped as one logical allocation (`ResourceGroup` + `ResourceGroupMember`).

## Allocation rules

- Allocation is transactional: multi-resource booking allocates all resources or none.
- `CapacityAllocation` records link a booking/hold to a slot/resource with quantity and release timestamp.
- No overbooking: `bookedCount + activeHolds <= capacity`.
- Confirmed allocations are never deleted or modified during schedule template changes.
