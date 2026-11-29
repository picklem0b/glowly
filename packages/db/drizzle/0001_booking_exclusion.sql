-- Double-booking is prevented by the database, not by application code.
-- btree_gist lets a GiST index use plain equality on staff_id, so one index
-- can enforce "same staff member, overlapping period" atomically under
-- concurrent inserts.
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint

-- Generated (not stored by hand) so it can never drift from starts_at/ends_at.
-- '[)' means the ends_at instant belongs to the next slot, so 09:00–10:00 and
-- 10:00–11:00 do not overlap.
ALTER TABLE "booking"
  ADD COLUMN "period" tstzrange
  GENERATED ALWAYS AS (tstzrange("starts_at", "ends_at", '[)')) STORED;
--> statement-breakpoint

-- Cancelled bookings free their slot, so they are excluded from the check.
ALTER TABLE "booking"
  ADD CONSTRAINT "booking_no_overlap_per_staff"
  EXCLUDE USING gist ("staff_id" WITH =, "period" WITH &&)
  WHERE ("status" <> 'cancelled');
