import { NextResponse } from "next/server";
import { bad, checkTripCode, cleanName } from "@/lib/api";
import { setLike } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = checkTripCode(req);
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const user = cleanName(body.user);
  if (!user) return bad("Enter your name first");
  await setLike(String(body.activityId), user, !!body.on);
  return NextResponse.json({ ok: true });
}
