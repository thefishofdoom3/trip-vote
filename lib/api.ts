import { NextResponse } from "next/server";

/** Optional group passcode: set TRIP_PASSCODE in Vercel to keep strangers out. */
export function checkTripCode(req: Request): NextResponse | null {
  const code = process.env.TRIP_PASSCODE;
  if (!code) return null;
  if (req.headers.get("x-trip-code") === code) return null;
  return NextResponse.json({ error: "Wrong or missing trip passcode" }, { status: 401 });
}

export function isAdmin(req: Request): boolean {
  const code = process.env.ADMIN_PASSCODE;
  if (!code) return false;
  return req.headers.get("x-admin-code") === code;
}

export function cleanName(v: unknown): string {
  return String(v ?? "")
    .replace(/[|\n\r]/g, " ")
    .trim()
    .slice(0, 32);
}

export function cleanText(v: unknown, max: number): string {
  return String(v ?? "").trim().slice(0, max);
}

export function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status });
}
