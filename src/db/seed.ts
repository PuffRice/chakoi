import "dotenv/config";
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { users, spots, spotDrinks, reviews } from "./schema";
import { hashPassword } from "../lib/password";

async function seed() {
  const db = getDb();
  console.log("Seeding চা কই? (chakoi) database...");

  // Ensure demo community user exists (password: ChaLover123!)
  const demoEmail = "demo@chakoi.bd";
  let [demoUser] = await db.select().from(users).where(eq(users.email, demoEmail));
  if (!demoUser) {
    [demoUser] = await db
      .insert(users)
      .values({
        name: "তানভীর (Tanvir)",
        email: demoEmail,
        passwordHash: hashPassword("ChaLover123!"),
        role: "user",
      })
      .returning();
  }

  const seedSpots = [
    {
      slug: "tsc-swapno-mamar-tong",
      name: "স্বপ্ন মামার টং",
      nameEn: "Swapno Mama's Tong",
      area: "TSC, Shahbagh",
      district: "Dhaka",
      address: "Opposite TSC Main Gate, University of Dhaka",
      description:
        "ঢাকা বিশ্ববিদ্যালয়ের আড্ডার প্রাণ। তিন ধরনের দুধ চা পাওয়া যায় — কনডেন্সড, গুঁড়া দুধ ও খাঁটি গরুর দুধ। রাতভর জমজমাট।",
      spotType: "tong",
      latitude: 23.7327,
      longitude: 90.3958,
      openTime: "06:30",
      closeTime: "02:00",
      is24Hours: false,
      drinks: [
        { category: "dudh_cha", name: "Dudh Cha (Condensed Milk)", milkType: "condensed", priceBdt: 15 },
        { category: "dudh_cha", name: "Dudh Cha (Powder Milk)", milkType: "powder", priceBdt: 20 },
        { category: "dudh_cha", name: "Dudh Cha (Real Cow Milk)", milkType: "cow", priceBdt: 25 },
        { category: "rong_cha", name: "Rong Cha (Lal Cha)", milkType: "none", priceBdt: 10 },
        { category: "lemon_cha", name: "Lebu Cha", milkType: "none", priceBdt: 12 },
        { category: "milk_coffee", name: "Milk Coffee", milkType: "none", priceBdt: 35 },
      ],
      reviews: [
        {
          rating: 5,
          comment: "গরুর দুধের চা টা অসাধারণ! ঘন আর চিনি একদম পারফেক্ট। বন্ধুদের নিয়ে আড্ডার সেরা জায়গা।",
        },
        {
          rating: 4,
          comment: "Great late-night vibe at TSC. Try the cow milk dudh cha with a little extra liquor.",
        },
      ],
    },
    {
      slug: "dhanmondi-15-malai-corner",
      name: "ধানমন্ডি মালাই কর্নার",
      nameEn: "Dhanmondi Malai Corner",
      area: "Dhanmondi 15",
      district: "Dhaka",
      address: "Near Satmasjid Road, Lane 15",
      description: "সন্ধ্যার পর ঘন মালাই আর খাঁটি গরুর দুধের চা। সাথে গরম সিঙ্গারা ও কফি।",
      spotType: "both",
      latitude: 23.7445,
      longitude: 90.3712,
      openTime: "15:00",
      closeTime: "23:30",
      is24Hours: false,
      drinks: [
        { category: "dudh_cha", name: "Dudh Cha (Real Cow Milk)", milkType: "cow", priceBdt: 30 },
        { category: "dudh_cha", name: "Dudh Cha (Condensed Milk)", milkType: "condensed", priceBdt: 20 },
        { category: "malai_cha", name: "Special Malai Cha", milkType: "cow", priceBdt: 40 },
        { category: "cold_coffee", name: "Cold Coffee", milkType: "none", priceBdt: 70 },
      ],
      reviews: [
        {
          rating: 5,
          comment: "মালাই চায়ের ওপরের সরটা দারুণ লাগে। দাম অনুযায়ী খুব ভালো মান।",
        },
      ],
    },
    {
      slug: "nilkhet-bhai-bhai-tong",
      name: "ভাই ভাই বইপাড়া টং",
      nameEn: "Bhai Bhai Book Market Tong",
      area: "Nilkhet",
      district: "Dhaka",
      address: "Gausul Azam Market Corner",
      description: "বই কেনার পর এক কাপ কড়া গুঁড়া দুধের চা বা আদা চা।",
      spotType: "tong",
      latitude: 23.7336,
      longitude: 90.3866,
      openTime: "08:00",
      closeTime: "22:00",
      is24Hours: false,
      drinks: [
        { category: "dudh_cha", name: "Dudh Cha (Powder Milk)", milkType: "powder", priceBdt: 15 },
        { category: "dudh_cha", name: "Dudh Cha (Condensed Milk)", milkType: "condensed", priceBdt: 12 },
        { category: "ginger_cha", name: "Ada Cha", milkType: "none", priceBdt: 10 },
        { category: "black_coffee", name: "Black Coffee", milkType: "none", priceBdt: 25 },
      ],
      reviews: [
        { rating: 4, comment: "Quick, cheap, and super strong liquor. Perfect after Nilkhet book hunting." },
      ],
    },
    {
      slug: "sreemangal-nilkantha-tea-cabin",
      name: "নীলকণ্ঠ টি কেবিন",
      nameEn: "Nilkantha Tea Cabin",
      area: "Ramnagar, Sreemangal",
      district: "Sreemangal / Moulvibazar",
      address: "Kalighat Road, near BDR camp",
      description: "বিখ্যাত ৭ লেয়ারের চা সহ খাঁটি সিলেটি বাগানের চা পাতার স্বাদ।",
      spotType: "cafe",
      latitude: 24.3039,
      longitude: 91.7412,
      openTime: "08:00",
      closeTime: "20:00",
      is24Hours: false,
      drinks: [
        { category: "other", name: "7-Layer Special Cha", milkType: "none", priceBdt: 80 },
        { category: "dudh_cha", name: "Dudh Cha (Real Cow Milk)", milkType: "cow", priceBdt: 30 },
        { category: "green_cha", name: "Sylhet Green Tea", milkType: "none", priceBdt: 25 },
        { category: "lemon_cha", name: "Mint Lemon Tea", milkType: "none", priceBdt: 20 },
      ],
      reviews: [
        { rating: 5, comment: "শ্রীমঙ্গল এসে এই চা না খেলে ট্রিপ অসম্পূর্ণ! পরিবেশটাও খুব সুন্দর।" },
      ],
    },
    {
      slug: "chattogram-gec-tandoori-house",
      name: "জিইসি তন্দুরি ও চা ঘর",
      nameEn: "GEC Tandoori & Cha Ghar",
      area: "GEC Circle",
      district: "Chattogram",
      address: "O.R. Nizam Road, beside Central Plaza",
      description: "চট্টগ্রামের জনপ্রিয় তন্দুরি চা আর মাটির ভাঁড়ে গরুর দুধের চা।",
      spotType: "both",
      latitude: 22.3591,
      longitude: 91.8215,
      openTime: "14:00",
      closeTime: "00:30",
      is24Hours: false,
      drinks: [
        { category: "tandoori_cha", name: "Matka Tandoori Cha", milkType: "cow", priceBdt: 50 },
        { category: "dudh_cha", name: "Dudh Cha (Real Cow Milk)", milkType: "cow", priceBdt: 25 },
        { category: "dudh_cha", name: "Dudh Cha (Powder Milk)", milkType: "powder", priceBdt: 20 },
        { category: "masala_cha", name: "Masala Cha", milkType: "cow", priceBdt: 35 },
        { category: "milk_coffee", name: "Smoky Milk Coffee", milkType: "none", priceBdt: 45 },
      ],
      reviews: [
        { rating: 5, comment: "মাটির ভাঁড়ের স্মোকি ফ্লেভারটা দারুণ! সন্ধ্যায় একটু ভিড় থাকে।" },
      ],
    },
    {
      slug: "sylhet-zindabazar-pansi-cha",
      name: "জিন্দাবাজার আড্ডা চা স্টল",
      nameEn: "Zindabazar Adda Cha Stall",
      area: "Zindabazar",
      district: "Sylhet",
      address: "Point Mor, Zindabazar",
      description: "খাঁটি গরুর দুধ আর দারুচিনি-এলাচ দেওয়া মশলা চা। গভীর রাত পর্যন্ত খোলা।",
      spotType: "tong",
      latitude: 24.8965,
      longitude: 91.8698,
      openTime: "00:00",
      closeTime: "23:59",
      is24Hours: true,
      drinks: [
        { category: "dudh_cha", name: "Dudh Cha (Real Cow Milk)", milkType: "cow", priceBdt: 25 },
        { category: "dudh_cha", name: "Dudh Cha (Condensed Milk)", milkType: "condensed", priceBdt: 15 },
        { category: "masala_cha", name: "Sylheti Masala Cha", milkType: "cow", priceBdt: 25 },
        { category: "rong_cha", name: "Strong Lal Cha", milkType: "none", priceBdt: 10 },
      ],
      reviews: [
        { rating: 4, comment: "Open 24 hours — lifesaver after late-night Sylhet train arrivals." },
      ],
    },
    {
      slug: "rajshahi-t-badh-river-cha",
      name: "টি-বাঁধ নদীর ধারের চা",
      nameEn: "T-Badh Riverside Cha",
      area: "T-Badh, Padma Bank",
      district: "Rajshahi",
      address: "Padma River Embankment",
      description: "পদ্মার বাতাসে বসে গরম গরম দুধ চা আর কফি উপভোগ করার সেরা জায়গা।",
      spotType: "tong",
      latitude: 24.3612,
      longitude: 88.5877,
      openTime: "15:30",
      closeTime: "22:30",
      is24Hours: false,
      drinks: [
        { category: "dudh_cha", name: "Dudh Cha (Powder Milk)", milkType: "powder", priceBdt: 15 },
        { category: "dudh_cha", name: "Dudh Cha (Condensed Milk)", milkType: "condensed", priceBdt: 15 },
        { category: "malai_cha", name: "Malai Cha", milkType: "cow", priceBdt: 30 },
        { category: "milk_coffee", name: "Hot Milk Coffee", milkType: "none", priceBdt: 35 },
      ],
      reviews: [
        { rating: 5, comment: "সূর্যাস্তের সময় পদ্মার পাড়ে বসে চা খাওয়ার অভিজ্ঞতাই আলাদা!" },
      ],
    },
  ];

  for (const data of seedSpots) {
    const [existing] = await db.select().from(spots).where(eq(spots.slug, data.slug));
    if (existing) {
      console.log(`Skipping existing spot: ${data.slug}`);
      continue;
    }

    const avgRating =
      data.reviews.length > 0
        ? data.reviews.reduce((sum, r) => sum + r.rating, 0) / data.reviews.length
        : 0;

    const [inserted] = await db
      .insert(spots)
      .values({
        slug: data.slug,
        name: data.name,
        nameEn: data.nameEn,
        area: data.area,
        district: data.district,
        address: data.address,
        description: data.description,
        spotType: data.spotType,
        latitude: data.latitude,
        longitude: data.longitude,
        openTime: data.openTime,
        closeTime: data.closeTime,
        is24Hours: data.is24Hours,
        avgRating: Number(avgRating.toFixed(2)),
        reviewCount: data.reviews.length,
        createdById: demoUser.id,
      })
      .returning();

    if (data.drinks.length > 0) {
      await db.insert(spotDrinks).values(
        data.drinks.map((d) => ({
          spotId: inserted.id,
          category: d.category,
          name: d.name,
          milkType: d.milkType,
          priceBdt: d.priceBdt,
          isAvailable: true,
        }))
      );
    }

    if (data.reviews.length > 0) {
      await db.insert(reviews).values(
        data.reviews.map((r) => ({
          spotId: inserted.id,
          userId: demoUser.id,
          rating: r.rating,
          comment: r.comment,
        }))
      );
    }

    console.log(`Seeded spot: ${data.name} (${data.area})`);
  }

  console.log("Seed complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
