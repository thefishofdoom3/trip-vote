import { NextResponse } from "next/server";
import { checkTripCode } from "@/lib/api";
import { getState } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = checkTripCode(req);
  if (denied) return denied;
  const state = await getState();
  return NextResponse.json({
    ...state,
    passcodeRequired: !!process.env.TRIP_PASSCODE,
    adminEnabled: !!process.env.ADMIN_PASSCODE,
  });
}
