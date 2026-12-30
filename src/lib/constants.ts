export type Locale = "bn" | "en";

export const MILK_TYPES = [
  {
    value: "condensed",
    bn: "কনডেন্সড মিল্ক",
    en: "Condensed Milk",
    shortBn: "কনডেন্সড",
    shortEn: "Condensed",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
  },
  {
    value: "powder",
    bn: "গুঁড়া দুধ",
    en: "Powder Milk",
    shortBn: "গুঁড়া দুধ",
    shortEn: "Powder",
    badgeClass: "bg-orange-100 text-orange-900 border-orange-200",
  },
  {
    value: "cow",
    bn: "খাঁটি গরুর দুধ",
    en: "Real Cow Milk",
    shortBn: "গরুর দুধ",
    shortEn: "Cow Milk",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200",
  },
] as const;

export type MilkTypeValue = (typeof MILK_TYPES)[number]["value"];

export const DRINK_CATEGORIES = [
  { value: "dudh_cha", bn: "দুধ চা", en: "Dudh Cha (Milk Tea)", isCoffee: false },
  { value: "malai_cha", bn: "মালাই চা", en: "Malai Cha", isCoffee: false },
  { value: "rong_cha", bn: "রং চা / লাল চা", en: "Rong Cha (Black Tea)", isCoffee: false },
  { value: "masala_cha", bn: "মশলা চা", en: "Masala Cha", isCoffee: false },
  { value: "lemon_cha", bn: "লেবু চা", en: "Lemon Cha", isCoffee: false },
  { value: "ginger_cha", bn: "আদা চা", en: "Ginger Cha", isCoffee: false },
  { value: "tandoori_cha", bn: "তন্দুরি চা", en: "Tandoori Cha", isCoffee: false },
  { value: "green_cha", bn: "গ্রিন টি", en: "Green Tea", isCoffee: false },
  { value: "milk_coffee", bn: "দুধ কফি", en: "Milk Coffee", isCoffee: true },
  { value: "black_coffee", bn: "ব্ল্যাক কফি", en: "Black Coffee", isCoffee: true },
  { value: "cold_coffee", bn: "কোল্ড কফি", en: "Cold Coffee", isCoffee: true },
  { value: "other", bn: "অন্যান্য চা/কফি", en: "Other Cha / Coffee", isCoffee: false },
] as const;

export type DrinkCategoryValue = (typeof DRINK_CATEGORIES)[number]["value"];

export const SPOT_TYPES = [
  { value: "tong", bn: "টং দোকান", en: "Tong Stall" },
  { value: "cafe", bn: "ক্যাফে", en: "Cafe" },
  { value: "both", bn: "চা ও কফি শপ", en: "Cha & Coffee Shop" },
  { value: "bakery", bn: "বেকারি ও টি-স্টল", en: "Bakery & Tea Stall" },
] as const;

export type SpotTypeValue = (typeof SPOT_TYPES)[number]["value"];

export const BD_DISTRICTS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Cumilla",
  "Gazipur",
  "Narayanganj",
  "Cox's Bazar",
  "Bogura",
  "Sreemangal / Moulvibazar",
  "Jessore",
  "Kushtia",
  "Noakhali",
  "Feni",
  "Brahmanbaria",
  "Tangail",
  "Savar",
  "Pabna",
  "Dinajpur",
  "Rangamati",
  "Bandarban",
  "Khagrachhari",
  "Narsingdi",
  "Manikganj",
  "Munshiganj",
  "Faridpur",
  "Gopalganj",
  "Kishoreganj",
  "Netrokona",
  "Sherpur",
  "Jamalpur",
  "Habiganj",
  "Sunamganj",
  "Chandpur",
  "Lakshmipur",
  "Sirajganj",
  "Natore",
  "Naogaon",
  "Chapainawabganj",
  "Joypurhat",
  "Satkhira",
  "Bagerhat",
  "Jhenaidah",
  "Magura",
  "Narail",
  "Chuadanga",
  "Meherpur",
  "Patuakhali",
  "Bhola",
  "Pirojpur",
  "Jhalokathi",
  "Barguna",
  "Thakurgaon",
  "Panchagarh",
  "Nilphamari",
  "Lalmonirhat",
  "Kurigram",
  "Gaibandha",
  "Shariatpur",
  "Madaripur",
  "Rajbari",
] as const;

export const DISTRICT_CENTERS: Record<string, [number, number]> = {
  Dhaka: [23.8103, 90.4125],
  Chattogram: [22.3569, 91.7832],
  Sylhet: [24.8949, 91.8687],
  Rajshahi: [24.3745, 88.6042],
  Khulna: [22.8456, 89.5403],
  Barishal: [22.701, 90.3535],
  Rangpur: [25.7439, 89.2752],
  Mymensingh: [24.7471, 90.4203],
  Cumilla: [23.4607, 91.1809],
  "Cox's Bazar": [21.4272, 92.0058],
  "Sreemangal / Moulvibazar": [24.3065, 91.7296],
  Gazipur: [23.9999, 90.4203],
  Narayanganj: [23.6238, 90.5],
  Bogura: [24.8465, 89.3776],
};

export function getMilkLabel(value: string | null | undefined, locale: Locale): string {
  const found = MILK_TYPES.find((m) => m.value === value);
  if (!found) return "";
  return locale === "bn" ? found.bn : found.en;
}

export function getDrinkCategoryLabel(category: string, locale: Locale): string {
  const found = DRINK_CATEGORIES.find((c) => c.value === category);
  if (!found) return category;
  return locale === "bn" ? found.bn : found.en;
}

export function getSpotTypeLabel(type: string, locale: Locale): string {
  const found = SPOT_TYPES.find((t) => t.value === type);
  if (!found) return type;
  return locale === "bn" ? found.bn : found.en;
}

export function formatTime12h(time: string | null | undefined): string {
  if (!time) return "";
  const [hStr, mStr] = time.split(":");
  const h = Number(hStr);
  const m = Number(mStr ?? 0);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatPriceRange(drinks: { priceBdt: number }[]): string {
  if (!drinks.length) return "—";
  const prices = drinks.map((d) => d.priceBdt).filter((p) => Number.isFinite(p) && p >= 0);
  if (!prices.length) return "—";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? `৳${min}` : `৳${min}–৳${max}`;
}

export function isValidSafeUrl(url: string): boolean {
  if (url.startsWith("/uploads/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const BANGLADESH_CENTER: [number, number] = [23.685, 90.3563];
