export type City = "dalat" | "phanthiet";

export type Category =
  | "resort"
  | "sight"
  | "nature"
  | "adventure"
  | "food"
  | "cafe"
  | "nightlife"
  | "chill"
  | "event";

export type BestTime = "sunrise" | "morning" | "afternoon" | "sunset" | "evening" | "night" | "any";

export interface Activity {
  id: string;
  title: string;
  city: City;
  category: Category;
  description: string;
  durationMin: number; // estimated time spent there, in minutes
  bestTime: BestTime[];
  price?: string; // rough cost note
  location?: string; // address / area, also used for the Maps link
  imageUrl?: string; // explicit photo URL (wins over imageQuery)
  imageQuery?: string; // Wikimedia Commons search used to auto-find a photo
  tip?: string;
  createdBy: string;
  createdAt: number;
  seeded?: boolean;
}

export type Stage = "propose" | "vote" | "final";

export interface Settings {
  stage: Stage;
}

export interface TripState {
  settings: Settings;
  activities: Activity[];
  likes: Record<string, string[]>; // activityId -> users
  votes: Record<string, Record<string, string[]>>; // slotId -> activityId -> users
  finals: Record<string, string>; // slotId -> activityId (locked by admin)
  storage: "redis" | "memory";
}
