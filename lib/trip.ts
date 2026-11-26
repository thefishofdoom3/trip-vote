import type { BestTime, Category, City } from "./types";

/* ------------------------------------------------------------------
   Edit this file to change the trip: days, cities, slots, fixed items.
   ------------------------------------------------------------------ */

export const TRIP_NAME = "Year-End Trip: Dalat → Phan Thiet";
export const TRIP_DATES = "28 Dec 2026 – 1 Jan 2027";

export const CITIES: Record<City, { name: string; emoji: string; base: string }> = {
  dalat: { name: "Đà Lạt", emoji: "🌲", base: "Terracotta Hotel & Resort, Tuyền Lâm Lake" },
  phanthiet: { name: "Phan Thiết · Mũi Né", emoji: "🏖️", base: "Mũi Né / Phan Thiết" },
};

export const CATEGORIES: Record<Category, { label: string; emoji: string }> = {
  resort: { label: "At the resort", emoji: "🎾" },
  sight: { label: "Sightseeing", emoji: "📸" },
  nature: { label: "Nature", emoji: "🌿" },
  adventure: { label: "Adventure", emoji: "🧗" },
  food: { label: "Food", emoji: "🍜" },
  cafe: { label: "Café", emoji: "☕" },
  nightlife: { label: "Nightlife", emoji: "🍹" },
  chill: { label: "Chill / spa", emoji: "🧖" },
  event: { label: "Event", emoji: "🎆" },
};

export const BEST_TIMES: Record<BestTime, string> = {
  sunrise: "Sunrise",
  morning: "Morning",
  afternoon: "Afternoon",
  sunset: "Sunset",
  evening: "Evening",
  night: "Late night",
  any: "Any time",
};

export type SlotKey = "morning" | "lunch" | "afternoon" | "dinner" | "night";

export const SLOT_DEFS: Record<SlotKey, { label: string; time: string; emoji: string; fits: BestTime[] }> = {
  morning: { label: "Morning", time: "06:00–11:00", emoji: "🌅", fits: ["sunrise", "morning", "any"] },
  lunch: { label: "Lunch", time: "11:00–13:30", emoji: "🍱", fits: ["morning", "afternoon", "any"] },
  afternoon: { label: "Afternoon", time: "13:30–17:30", emoji: "☀️", fits: ["afternoon", "sunset", "any"] },
  dinner: { label: "Dinner", time: "17:30–20:30", emoji: "🍽️", fits: ["sunset", "evening", "any"] },
  night: { label: "Night", time: "20:30–late", emoji: "🌙", fits: ["evening", "night", "any"] },
};

export interface Slot {
  id: string; // e.g. "2026-12-28_morning"
  key: SlotKey;
  city: City;
  fixed?: string; // if set, slot is not voted on (e.g. travel)
}

export interface Day {
  date: string; // ISO date
  label: string;
  city: City;
  note?: string;
  slots: Slot[];
}

function day(date: string, label: string, city: City, note: string | undefined, fixed: Partial<Record<SlotKey, string>> = {}, cityOverride: Partial<Record<SlotKey, City>> = {}): Day {
  const keys: SlotKey[] = ["morning", "lunch", "afternoon", "dinner", "night"];
  return {
    date,
    label,
    city,
    note,
    slots: keys.map((key) => ({ id: `${date}_${key}`, key, city: cityOverride[key] ?? city, fixed: fixed[key] })),
  };
}

export const DAYS: Day[] = [
  day("2026-12-28", "Mon 28/12", "dalat", "Arrive in Đà Lạt · check in at Terracotta (from 14:00)"),
  day("2026-12-29", "Tue 29/12", "dalat", "Full day in Đà Lạt · Flower Festival season"),
  day(
    "2026-12-30",
    "Wed 30/12",
    "phanthiet",
    "Check out · drive Đà Lạt → Phan Thiết (~3.5–4h)",
    { lunch: "🚐 On the road: Đà Lạt → Phan Thiết" },
    { morning: "dalat" }
  ),
  day("2026-12-31", "Thu 31/12", "phanthiet", "New Year's Eve by the sea 🎆"),
  day("2027-01-01", "Fri 1/1", "phanthiet", "Happy New Year! Last day · head home", { dinner: "🏠 Head home", night: "🏠 Head home" }),
];

export const ALL_SLOTS: Slot[] = DAYS.flatMap((d) => d.slots);
