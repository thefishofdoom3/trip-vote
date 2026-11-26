"use client";

import { useMemo, useState } from "react";
import { BEST_TIMES, CATEGORIES, CITIES } from "@/lib/trip";
import type { Activity, Category, City } from "@/lib/types";
import type { FullState } from "./App";
import { api, fmtDuration, mapsUrl } from "./client";
import Photo from "./Photo";

type Act = (fn: () => Promise<unknown>, ok?: string) => Promise<void>;

export default function Ideas({
  state,
  user,
  act,
  onEdit,
}: {
  state: FullState;
  user: string;
  act: Act;
  onEdit: (a: Activity) => void;
}) {
  const [city, setCity] = useState<City | "all">("all");
  const [cat, setCat] = useState<Category | "all">("all");
  const [sort, setSort] = useState<"likes" | "new" | "short">("likes");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const ql = q.toLowerCase();
    const l = state.activities.filter(
      (a) =>
        (city === "all" || a.city === city) &&
        (cat === "all" || a.category === cat) &&
        (!ql || `${a.title} ${a.description} ${a.location ?? ""}`.toLowerCase().includes(ql))
    );
    const likes = (a: Activity) => state.likes[a.id]?.length ?? 0;
    if (sort === "likes") l.sort((a, b) => likes(b) - likes(a) || Number(!!a.seeded) - Number(!!b.seeded));
    if (sort === "new") l.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "short") l.sort((a, b) => a.durationMin - b.durationMin);
    return l;
  }, [state, city, cat, sort, q]);

  const usedCats = useMemo(() => {
    const s = new Set(state.activities.filter((a) => city === "all" || a.city === city).map((a) => a.category));
    return (Object.keys(CATEGORIES) as Category[]).filter((c) => s.has(c));
  }, [state.activities, city]);

  return (
    <section>
      {state.settings.stage === "propose" && (
        <div className="intro">
          <b>Stage 1:</b> browse the researched ideas, ❤️ the ones you like and add your own (with a photo + time
          needed). When everyone&apos;s done, the organiser opens voting.
        </div>
      )}

      <div className="filters">
        <div className="seg">
          <button className={city === "all" ? "on" : ""} onClick={() => setCity("all")}>
            All
          </button>
          {(Object.keys(CITIES) as City[]).map((c) => (
            <button key={c} className={city === c ? "on" : ""} onClick={() => setCity(c)}>
              {CITIES[c].emoji} {CITIES[c].name}
            </button>
          ))}
        </div>
        <div className="chips">
          <button className={cat === "all" ? "chip on" : "chip"} onClick={() => setCat("all")}>
            Everything
          </button>
          {usedCats.map((c) => (
            <button key={c} className={cat === c ? "chip on" : "chip"} onClick={() => setCat(c)}>
              {CATEGORIES[c].emoji} {CATEGORIES[c].label}
            </button>
          ))}
        </div>
        <div className="row">
          <input className="search" placeholder="Search ideas…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="likes">Most liked</option>
            <option value="new">Newest</option>
            <option value="short">Shortest</option>
          </select>
        </div>
      </div>

      <p className="muted count">{list.length} ideas</p>

      <div className="grid">
        {list.map((a) => {
          const likers = state.likes[a.id] ?? [];
          const mine = likers.includes(user);
          return (
            <article key={a.id} className="card">
              <div className="card-photo">
                <Photo a={a} />
                <span className={`city-tag ${a.city}`}>
                  {CITIES[a.city].emoji} {CITIES[a.city].name}
                </span>
                <span className="dur-tag">⏱ {fmtDuration(a.durationMin)}</span>
              </div>
              <div className="card-body">
                <div className="card-cat">
                  {CATEGORIES[a.category].emoji} {CATEGORIES[a.category].label}
                  <span className="dot">·</span>
                  {a.bestTime.map((t) => BEST_TIMES[t]).join(", ")}
                </div>
                <h3>{a.title}</h3>
                {a.description && <p className="desc">{a.description}</p>}
                {a.tip && <p className="tip">💡 {a.tip}</p>}
                <div className="meta">
                  {a.price && <span>💸 {a.price}</span>}
                  {a.location && (
                    <a href={mapsUrl(a)} target="_blank" rel="noreferrer">
                      📍 {a.location}
                    </a>
                  )}
                  {!a.location && (
                    <a href={mapsUrl(a)} target="_blank" rel="noreferrer">
                      📍 Map
                    </a>
                  )}
                </div>
                <div className="card-foot">
                  <button
                    className={`like ${mine ? "on" : ""}`}
                    onClick={() => act(() => api("/api/like", { method: "POST", body: { activityId: a.id, user, on: !mine } }))}
                    title={likers.join(", ")}
                  >
                    {mine ? "❤️" : "🤍"} {likers.length || ""}
                  </button>
                  <span className="likers">{likers.slice(0, 4).join(", ")}{likers.length > 4 ? ` +${likers.length - 4}` : ""}</span>
                  <button className="ghost small" onClick={() => onEdit(a)}>
                    Edit
                  </button>
                </div>
                <div className="by">by {a.createdBy}</div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
