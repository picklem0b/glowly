import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  smallint,
  text,
  time,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const createdAt = timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const salon = pgTable("salon", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  tagline: text("tagline"),
  about: text("about"),
  addressLine: text("address_line").notNull(),
  suburb: text("suburb").notNull(),
  city: text("city").notNull().default("Johannesburg"),
  timezone: text("timezone").notNull().default("Africa/Johannesburg"),
  lat: text("lat").notNull(),
  lng: text("lng").notNull(),
  rating: text("rating"),
  ratingCount: integer("rating_count").notNull().default(0),
  heroImageUrl: text("hero_image_url"),
  featuredUntil: timestamp("featured_until", { withTimezone: true }),
  status: text("status").notNull().default("verified"),
  createdAt,
});

export const service = pgTable(
  "service",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    salonId: uuid("salon_id")
      .notNull()
      .references(() => salon.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    durationMinutes: smallint("duration_minutes").notNull(),
    priceCents: integer("price_cents").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: smallint("sort_order").notNull().default(0),
    createdAt,
  },
  (table) => [
    index("service_salon_idx").on(table.salonId),
    check("service_duration_positive", sql`${table.durationMinutes} > 0`),
    check("service_price_non_negative", sql`${table.priceCents} >= 0`),
  ],
);

export const staff = pgTable(
  "staff",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    salonId: uuid("salon_id")
      .notNull()
      .references(() => salon.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    title: text("title"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt,
  },
  (table) => [index("staff_salon_idx").on(table.salonId)],
);

/** 0 = Sunday … 6 = Saturday, matching Intl/JS getDay(). */
export const workingHours = pgTable(
  "working_hours",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    salonId: uuid("salon_id")
      .notNull()
      .references(() => salon.id, { onDelete: "cascade" }),
    staffId: uuid("staff_id").references(() => staff.id, { onDelete: "cascade" }),
    weekday: smallint("weekday").notNull(),
    opensAt: time("opens_at").notNull(),
    closesAt: time("closes_at").notNull(),
  },
  (table) => [
    unique("working_hours_salon_staff_weekday_key").on(
      table.salonId,
      table.staffId,
      table.weekday,
    ),
    check("working_hours_weekday_range", sql`${table.weekday} between 0 and 6`),
    check("working_hours_opens_before_closes", sql`${table.opensAt} < ${table.closesAt}`),
  ],
);

/**
 * The anti-double-booking guarantee is a generated `period` tstzrange column
 * plus `EXCLUDE USING gist (staff_id WITH =, period WITH &&)`. Drizzle cannot
 * express either, so both live in drizzle/0001_booking_exclusion.sql.
 */
export const booking = pgTable(
  "booking",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    salonId: uuid("salon_id")
      .notNull()
      .references(() => salon.id, { onDelete: "restrict" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => service.id, { onDelete: "restrict" }),
    staffId: uuid("staff_id")
      .notNull()
      .references(() => staff.id, { onDelete: "restrict" }),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    customerEmail: text("customer_email"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),

    priceCents: integer("price_cents").notNull(),
    status: text("status").notNull().default("confirmed"),
    reference: text("reference").notNull(),
    createdAt,
  },
  (table) => [
    index("booking_staff_starts_idx").on(table.staffId, table.startsAt),
    index("booking_salon_starts_idx").on(table.salonId, table.startsAt),
    unique("booking_reference_key").on(table.reference),
    check("booking_ends_after_starts", sql`${table.endsAt} > ${table.startsAt}`),
    check(
      "booking_status_valid",
      sql`${table.status} in ('confirmed', 'cancelled', 'completed', 'no_show')`,
    ),
    check("booking_price_non_negative", sql`${table.priceCents} >= 0`),
  ],
);

export type Salon = typeof salon.$inferSelect;
export type Service = typeof service.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type WorkingHours = typeof workingHours.$inferSelect;
export type Booking = typeof booking.$inferSelect;
export type NewBooking = typeof booking.$inferInsert;
