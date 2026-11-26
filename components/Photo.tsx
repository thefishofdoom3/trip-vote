"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/trip";
import type { Activity } from "@/lib/types";
import { searchPhotos, type FoundPhoto } from "./client";

const FALLBACK: Record<string, string> = {
  dalat: "Da Lat Vietnam",
  phanthiet: "Mui Ne Vietnam",
};

export default function Photo({ a, className = "" }: { a: Activity; className?: string }) {
  const [src, setSrc] = useState<string | null>(a.imageUrl || null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    if (a.imageUrl) {
      setSrc(a.imageUrl);
      return;
    }
    setSrc(null);
    (async () => {
      const found = await searchPhotos(a.imageQuery || a.title, 3);
      let pick: FoundPhoto | null = found[0] ?? null;
      if (!pick) {
        // spread generic city photos so fallback cards don't all look identical
        const generic = await searchPhotos(FALLBACK[a.city], 8);
        pick = generic.length ? generic[hash(a.id) % generic.length] : null;
      }
      if (alive) setSrc(pick?.thumb ?? null);
    })();
    return () => {
      alive = false;
    };
  }, [a.imageUrl, a.imageQuery, a.title, a.city, a.id]);

  const cat = CATEGORIES[a.category];
  return (
    <div className={`photo ${a.city} ${className}`}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={a.title} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <span className="photo-emoji" aria-hidden>
          {cat?.emoji ?? "📍"}
        </span>
      )}
    </div>
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
