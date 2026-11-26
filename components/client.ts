"use client";

import type { Activity } from "@/lib/types";

const LS = {
  name: "trip_name",
  code: "trip_code",
  admin: "trip_admin",
};

export function lsGet(k: keyof typeof LS): string {
  try {
    return localStorage.getItem(LS[k]) ?? "";
  } catch {
    return "";
  }
}
export function lsSet(k: keyof typeof LS, v: string) {
  try {
    if (v) localStorage.setItem(LS[k], v);
    else localStorage.removeItem(LS[k]);
  } catch {}
}

export class ApiError extends Error {
  constructor(public status: number, msg: string) {
    super(msg);
  }
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(path, {
    method: opts.method ?? "GET",
    headers: {
      "content-type": "application/json",
      "x-trip-code": lsGet("code"),
      "x-admin-code": lsGet("admin"),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || `Error ${res.status}`);
  return data as T;
}

export function fmtDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

export function mapsUrl(a: Activity) {
  const q = a.location ? `${a.title}, ${a.location}` : a.title;
  const city = a.city === "dalat" ? "Đà Lạt" : "Phan Thiết";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${q}, ${city}, Vietnam`)}`;
}

/* ---------- Wikimedia Commons photo search (free, no key, CORS-enabled) ---------- */

export interface FoundPhoto {
  thumb: string;
  page: string;
  title: string;
}

const memo = new Map<string, Promise<FoundPhoto[]>>();
let active = 0;
const queue: (() => void)[] = [];
function limit<T>(fn: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const run = () => {
      active++;
      fn()
        .then(resolve, reject)
        .finally(() => {
          active--;
          queue.shift()?.();
        });
    };
    if (active < 4) run();
    else queue.push(run);
  });
}

export function searchPhotos(query: string, n = 8): Promise<FoundPhoto[]> {
  const key = `${query}::${n}`;
  if (memo.has(key)) return memo.get(key)!;
  const cacheKey = `photo_v1:${key}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const p = Promise.resolve(JSON.parse(cached) as FoundPhoto[]);
      memo.set(key, p);
      return p;
    }
  } catch {}
  const p = limit(async () => {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      origin: "*",
      generator: "search",
      gsrsearch: `${query} filetype:bitmap`,
      gsrnamespace: "6",
      gsrlimit: String(n),
      prop: "imageinfo",
      iiprop: "url|mime",
      iiurlwidth: "900",
    });
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
    const data = await res.json();
    const pages = Object.values((data?.query?.pages ?? {}) as Record<string, any>).sort(
      (a: any, b: any) => (a.index ?? 0) - (b.index ?? 0)
    );
    const out: FoundPhoto[] = pages
      .filter((p: any) => /image\/(jpeg|png|webp)/.test(p.imageinfo?.[0]?.mime ?? ""))
      .map((p: any) => ({
        thumb: p.imageinfo[0].thumburl || p.imageinfo[0].url,
        page: p.imageinfo[0].descriptionurl,
        title: String(p.title).replace(/^File:/, ""),
      }));
    try {
      localStorage.setItem(cacheKey, JSON.stringify(out));
    } catch {}
    return out;
  }).catch(() => [] as FoundPhoto[]);
  memo.set(key, p);
  return p;
}
