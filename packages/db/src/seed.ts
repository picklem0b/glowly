/**
 * Johannesburg seed for the S1 slice.
 *
 * Idempotent: each salon is removed (cascading its services, staff and hours)
 * before being re-inserted, so re-running never duplicates rows.
 *
 * Prices are integer cents. R380.00 → 38000.
 */
import { eq } from "drizzle-orm";

import { createDb } from "./client";
import { booking, salon, service, staff, workingHours } from "./schema";

type SeedService = { name: string; description: string; minutes: number; cents: number };
type SeedStaff = { name: string; title: string };
type SeedSalon = {
  slug: string;
  name: string;
  tagline: string;
  about: string;
  addressLine: string;
  suburb: string;
  lat: string;
  lng: string;
  rating: string | null;
  ratingCount: number;
  heroImageUrl: string;
  staff: SeedStaff[];
  services: SeedService[];
};

const CITY = "Johannesburg";
const TIMEZONE = "Africa/Johannesburg";

/** Mon–Sat 09:00–17:30, closed Sunday. Same for every seeded salon. */
const WEEK = [
  { weekday: 1, opensAt: "09:00", closesAt: "17:30" },
  { weekday: 2, opensAt: "09:00", closesAt: "17:30" },
  { weekday: 3, opensAt: "09:00", closesAt: "17:30" },
  { weekday: 4, opensAt: "09:00", closesAt: "17:30" },
  { weekday: 5, opensAt: "09:00", closesAt: "18:00" },
  { weekday: 6, opensAt: "08:30", closesAt: "15:00" },
];

const SALONS: SeedSalon[] = [
  {
    // The real one: this menu is what you take to a salon owner.
    slug: "luxe-beauty-studio",
    name: "Luxe Beauty Studio",
    tagline: "Hair, colour and quiet luxury in Sandton",
    about:
      "A small Sandton studio with four chairs and a colourist who takes her time. Walk in for a cut, stay for the head massage.",
    addressLine: "12 Maude Street, Sandton",
    suburb: "Sandton",
    lat: "-26.107600",
    lng: "28.056000",
    rating: "4.8",
    ratingCount: 214,
    heroImageUrl: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200",
    staff: [
      { name: "Thandi Mokoena", title: "Senior stylist & colourist" },
      { name: "Lerato Dube", title: "Stylist" },
    ],
    services: [
      {
        name: "Haircut & Style",
        description: "Consultation, wash, cut and blow-dry.",
        minutes: 45,
        cents: 38000,
      },
      {
        name: "Hair Spa & Treatment",
        description: "Deep-repair mask, steam and scalp massage.",
        minutes: 75,
        cents: 55000,
      },
      {
        name: "Balayage",
        description: "Hand-painted lightening with a gloss finish.",
        minutes: 150,
        cents: 125000,
      },
      {
        name: "Blow-dry",
        description: "Wash and finish, no cut.",
        minutes: 30,
        cents: 25000,
      },
    ],
  },
  {
    slug: "hair-spa-and-treatment",
    name: "Hair Spa & Treatment",
    tagline: "Afro-textured hair specialists in Rosebank",
    about:
      "Protective styling, silk presses and steam treatments for natural hair, five minutes from the Rosebank Gautrain station.",
    addressLine: "8 Oxford Road, Rosebank",
    suburb: "Rosebank",
    lat: "-26.146800",
    lng: "28.043600",
    rating: "4.7",
    ratingCount: 168,
    heroImageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200",
    staff: [
      { name: "Nomsa Khumalo", title: "Natural hair specialist" },
      { name: "Zanele Mabaso", title: "Stylist" },
    ],
    services: [
      {
        name: "Silk Press",
        description: "Wash, treatment and a lasting straight finish.",
        minutes: 120,
        cents: 62000,
      },
      {
        name: "Deep Conditioning",
        description: "Steam treatment with a protein or moisture mask.",
        minutes: 60,
        cents: 34000,
      },
      {
        name: "Knotless Braids",
        description: "Feeding braids, shoulder or mid-back length.",
        minutes: 240,
        cents: 95000,
      },
    ],
  },
  {
    slug: "sage-skin-studio",
    name: "Sage Skin Studio",
    tagline: "Clinical facials in Melville",
    about:
      "A two-room skin studio focused on acne and pigmentation, using a short, honest product list.",
    addressLine: "44 7th Street, Melville",
    suburb: "Melville",
    lat: "-26.175000",
    lng: "28.007000",
    rating: "4.9",
    ratingCount: 96,
    heroImageUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200",
    staff: [{ name: "Aisha Patel", title: "Aesthetician" }],
    services: [
      {
        name: "Signature Facial",
        description: "Double cleanse, extraction, mask and SPF.",
        minutes: 60,
        cents: 78000,
      },
      {
        name: "Chemical Peel",
        description: "Medium-depth peel for texture and pigmentation.",
        minutes: 45,
        cents: 92000,
      },
      {
        name: "Microneedling",
        description: "Collagen induction with a hydrating finish.",
        minutes: 75,
        cents: 145000,
      },
    ],
  },
];

async function main() {
  const db = createDb();

  for (const input of SALONS) {
    const existing = await db
      .select({ id: salon.id })
      .from(salon)
      .where(eq(salon.slug, input.slug));

    for (const row of existing) {
      await db.delete(booking).where(eq(booking.salonId, row.id));
      await db.delete(salon).where(eq(salon.id, row.id));
    }

    const [created] = await db
      .insert(salon)
      .values({
        slug: input.slug,
        name: input.name,
        tagline: input.tagline,
        about: input.about,
        addressLine: input.addressLine,
        suburb: input.suburb,
        city: CITY,
        timezone: TIMEZONE,
        lat: input.lat,
        lng: input.lng,
        rating: input.rating,
        ratingCount: input.ratingCount,
        heroImageUrl: input.heroImageUrl,
        status: "verified",
      })
      .returning({ id: salon.id });

    if (!created) throw new Error(`Insert failed for ${input.slug}`);

    await db.insert(service).values(
      input.services.map((s, i) => ({
        salonId: created.id,
        name: s.name,
        description: s.description,
        durationMinutes: s.minutes,
        priceCents: s.cents,
        sortOrder: i,
      })),
    );

    const staffRows = await db
      .insert(staff)
      .values(
        input.staff.map((s) => ({
          salonId: created.id,
          name: s.name,
          title: s.title,
        })),
      )
      .returning({ id: staff.id });

    // Salon-level opening hours (staffId null) …
    await db.insert(workingHours).values(
      WEEK.map((w) => ({
        salonId: created.id,
        staffId: null,
        weekday: w.weekday,
        opensAt: w.opensAt,
        closesAt: w.closesAt,
      })),
    );

    // … and the same hours per staff member, so slot generation can use either.
    for (const member of staffRows) {
      await db.insert(workingHours).values(
        WEEK.map((w) => ({
          salonId: created.id,
          staffId: member.id,
          weekday: w.weekday,
          opensAt: w.opensAt,
          closesAt: w.closesAt,
        })),
      );
    }

    console.log(
      `seeded ${input.name} — ${input.services.length} services, ${staffRows.length} staff`,
    );
  }

  console.log(`done: ${SALONS.length} salons in ${CITY}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
