import { z } from "zod";
import { randomBytes } from "crypto";
import { isValidSafeUrl } from "./constants";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name is too long"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(120),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const drinkInputSchema = z.object({
  category: z.enum([
    "dudh_cha",
    "malai_cha",
    "rong_cha",
    "masala_cha",
    "lemon_cha",
    "ginger_cha",
    "tandoori_cha",
    "green_cha",
    "milk_coffee",
    "black_coffee",
    "cold_coffee",
    "other",
  ]),
  name: z.string().trim().min(1).max(80),
  milkType: z.enum(["condensed", "powder", "cow", "none"]).nullable().optional(),
  priceBdt: z.coerce.number().int().min(1, "Price must be at least ৳1").max(5000),
});

export const createSpotSchema = z.object({
  name: z.string().trim().min(2, "Spot name is required").max(100),
  nameEn: z.string().trim().max(100).optional().or(z.literal("")),
  // AREA IS MANDATORY
  area: z.string().trim().min(2, "Area is mandatory (e.g. TSC, Dhanmondi)").max(100),
  district: z.string().trim().min(2).max(60).default("Dhaka"),
  // Everything else is OPTIONAL
  address: z.string().trim().max(200).optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  spotType: z.enum(["tong", "cafe", "both", "bakery"]).default("tong"),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  openTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid time format (HH:MM)")
    .optional()
    .or(z.literal("")),
  closeTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid time format (HH:MM)")
    .optional()
    .or(z.literal("")),
  is24Hours: z.boolean().optional().default(false),
  drinks: z.array(drinkInputSchema).max(30).optional().default([]),
  imageUrls: z
    .array(
      z
        .string()
        .trim()
        .max(500)
        .refine((val) => isValidSafeUrl(val), "Invalid image URL")
    )
    .max(6)
    .optional()
    .default([]),
});

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().or(z.literal("")),
});

export function generateSlug(base: string): string {
  const ascii = base
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  const suffix = randomBytes(3).toString("hex");
  return ascii ? `${ascii}-${suffix}` : `cha-spot-${suffix}`;
}
