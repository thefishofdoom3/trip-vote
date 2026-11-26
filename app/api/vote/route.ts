import { NextResponse } from "next/server";
import { bad, checkTripCode, cleanName } from "@/lib/api";
import { getState, setVote } from "@/lib/db";
import { ALL_SLOTS } from "@/lib/trip";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = checkTripCode(req);
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const user = cleanName(body.user);
  if (!user) return bad("Enter your name first");
  const slot = ALL_SLOTS.find((s) => s.id === body.slotId);
  if (!slot || slot.fixed) return bad("Invalid slot");
  const { settings, activities } = await getState();
  if (settings.stage !== "vote") return bad("Voting is not open right now", 403);
  const act = activities.find((a) => a.id === body.activityId);
  if (!act || act.city !== slot.city) return bad("That activity isn't in this city");
  await setVote(slot.id, act.id, user, !!body.on);
  return NextResponse.json({ ok: true });
}
