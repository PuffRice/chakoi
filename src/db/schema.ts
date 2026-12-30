import {
  pgTable,
  uuid,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)]
);

export const spots = pgTable(
  "spots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    nameEn: text("name_en"),
    area: text("area").notNull(),
    district: text("district").notNull().default("Dhaka"),
    address: text("address"),
    description: text("description"),
    spotType: text("spot_type").notNull().default("tong"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    openTime: text("open_time"),
    closeTime: text("close_time"),
    is24Hours: boolean("is_24_hours").notNull().default(false),
    avgRating: doublePrecision("avg_rating").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    createdById: uuid("created_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("spots_area_idx").on(table.area),
    index("spots_district_idx").on(table.district),
    index("spots_created_at_idx").on(table.createdAt),
  ]
);

export const spotDrinks = pgTable(
  "spot_drinks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    spotId: uuid("spot_id")
      .references(() => spots.id, { onDelete: "cascade" })
      .notNull(),
    category: text("category").notNull(),
    name: text("name").notNull(),
    milkType: text("milk_type"),
    priceBdt: integer("price_bdt").notNull(),
    isAvailable: boolean("is_available").notNull().default(true),
  },
  (table) => [index("spot_drinks_spot_idx").on(table.spotId)]
);

export const spotImages = pgTable(
  "spot_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    spotId: uuid("spot_id")
      .references(() => spots.id, { onDelete: "cascade" })
      .notNull(),
    url: text("url").notNull(),
    caption: text("caption"),
    uploadedById: uuid("uploaded_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("spot_images_spot_idx").on(table.spotId)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    spotId: uuid("spot_id")
      .references(() => spots.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("reviews_spot_idx").on(table.spotId),
    index("reviews_user_idx").on(table.userId),
  ]
);

export type User = typeof users.$inferSelect;
export type Spot = typeof spots.$inferSelect;
export type SpotDrink = typeof spotDrinks.$inferSelect;
export type SpotImage = typeof spotImages.$inferSelect;
export type Review = typeof reviews.$inferSelect;
