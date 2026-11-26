import { NextResponse } from "next/server";
import { bad, checkTripCode, isAdmin } from "@/lib/api";
import { resetVotes, seedIfNeeded, setFinal, setSettings } from "@/lib/db";
import { ALL_SLOTS } from "@/lib/trip";
import type { Stage } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = checkTripCode(req);
  if (denied) return denied;
  if (!process.env.ADMIN_PASSCODE) return bad("Set ADMIN_PASSCODE in Vercel to enable admin", 403);
  if (!isAdmin(req)) return bad("Wrong admin passcode", 401);
  const body = await req.json().catch(() => ({}));

  switch (body.action) {
    case "check":
      return NextResponse.json({ ok: true });
    case "stage": {
      const stage = body.stage as Stage;
      if (!["propose", "vote", "final"].includes(stage)) return bad("Bad stage");
      await setSettings({ stage });
      return NextResponse.json({ ok: true });
    }
    case "final": {
      if (!ALL_SLOTS.some((s) => s.id === body.slotId)) return bad("Bad slot");
      await setFinal(String(body.slotId), body.activityId ? String(body.activityId) : null);
      return NextResponse.json({ ok: true });
    }
    case "reseed":
      await seedIfNeeded(true);
      return NextResponse.json({ ok: true });
    case "resetVotes":
      await resetVotes();
      return NextResponse.json({ ok: true });
    default:
      return bad("Unknown action");
  }
}
