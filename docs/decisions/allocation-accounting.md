# Allocation Accounting Specification

## Canonical model (quantities, not record counts)

The accounting model distinguishes five quantities:

1. **Slot participant capacity** (`Slot.capacity`): max participants per slot.
2. **Maximum bookings per slot** (`ScheduleTemplate.maxBookingsPerSlot`): max booking records.
3. **Resource quantity** (`Resource.quantity`): how many of a resource exist.
4. **Resource participant capacity** (`Resource.capacity`): participants per resource unit.
5. **Confirmed allocations** (`CapacityAllocation` with `bookingId`, `releasedAt` null): committed.
6. **Active hold allocations** (`CapacityAllocation` with `holdId`, `releasedAt` null): reserved.
7. **Released allocations** (`CapacityAllocation.releasedAt` set): freed.

Remaining capacity per slot:

```
remaining = Slot.capacity - SUM(confirmed allocation quantities)
                            - SUM(active hold allocation quantities)
```

## Rules

- Every allocation carries a well-defined `quantity` and an ownership relationship
  (`bookingId` OR `holdId`).
- Record count is never used as a substitute for allocated quantity.
- Multi-resource booking allocates all required resources or none (atomic transaction).
- Cancellation releases every allocation exactly once (`releasedAt` set once per allocation).
- Row-level locking (`SELECT ... FOR UPDATE`) on the slot during allocation prevents concurrent
  overbooking.
- Unknown, inactive or under-maintenance resources are rejected, never silently ignored.
- Resources are validated to belong to the booking's location/facility.
