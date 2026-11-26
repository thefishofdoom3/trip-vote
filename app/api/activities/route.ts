import { NextResponse } from "next/server";
import { bad, checkTripCode, cleanName, cleanText, isAdmin } from "@/lib/api";
import { deleteActivity, getActivity, getState, saveActivity } from "@/lib/db";
import { BEST_TIMES, CATEGORIES } from "@/lib/trip";
import type { Activity, BestTime, Category, City } from "@/lib/types";

export const dynamic = "force-dynamic";

function parse(body: Record<string, unknown>, base?: Activity): Activity | string {
  const title = cleanText(body.title, 80);
  if (!title) return "Title is required";
  const city = body.city === "phanthiet" ? "phanthiet" : body.city === "dalat" ? "dalat" : null;
  if (!city) return "Pick a city";
  const category = (Object.keys(CATEGORIES).includes(String(body.category)) ? body.category : "sight") as Category;
  const durationMin = Math.max(15, Math.min(720, Math.round(Number(body.durationMin) || 60)));
  const bestTime = (Array.isArray(body.bestTime) ? body.bestTime : [])
    .map(String)
    .filter((t) => t in BEST_TIMES) as BestTime[];
  const imageUrl = cleanText(body.imageUrl, 1000);
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) return "Image must be an http(s) URL";
  return {
    id: base?.id ?? `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    city: city as City,
    category,
    durationMin,
    bestTime: bestTime.length ? bestTime : ["any"],
    description: cleanText(body.description, 600),
    price: cleanText(body.price, 80) || undefined,
    location: cleanText(body.location, 160) || undefined,
    tip: cleanText(body.tip, 300) || undefined,
    imageUrl: imageUrl || undefined,
    imageQuery: cleanText(body.imageQuery, 100) || base?.imageQuery || title,
    createdBy: base?.createdBy ?? cleanName(body.user),
    createdAt: base?.createdAt ?? Date.now(),
    seeded: base?.seeded,
  };
}

export async function POST(req: Request) {
  const denied = checkTripCode(req);
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  if (!cleanName(body.user)) return bad("Enter your name first");
  const { settings } = await getState();
  if (settings.stage === "final" && !isAdmin(req)) return bad("The plan is locked", 403);
  const a = parse(body);
  if (typeof a === "string") return bad(a);
  await saveActivity(a);
  return NextResponse.json(a);
}

export async function PUT(req: Request) {
  const denied = checkTripCode(req);
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const existing = await getActivity(String(body.id));
  if (!existing) return bad("Not found", 404);
  const user = cleanName(body.user);
  if (!user) return bad("Enter your name first");
  // Anyone in the group can improve an idea (e.g. fix a photo); keep it simple & trusting.
  const a = parse(body, existing);
  if (typeof a === "string") return bad(a);
  await saveActivity(a);
  return NextResponse.json(a);
}

export async function DELETE(req: Request) {
  const denied = checkTripCode(req);
  if (denied) return denied;
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  const user = cleanName(url.searchParams.get("user"));
  const existing = await getActivity(id);
  if (!existing) return bad("Not found", 404);
  if (!isAdmin(req) && existing.createdBy !== user) return bad("Only the creator or admin can delete this", 403);
  await deleteActivity(id);
  return NextResponse.json({ ok: true });
}
