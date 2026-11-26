"use client";

import { CITIES, DAYS, SLOT_DEFS } from "@/lib/trip";
import type { Activity } from "@/lib/types";
import type { FullState } from "./App";
import { api, fmtDuration, lsGet, mapsUrl } from "./client";
import Photo from "./Photo";

type Act = (fn: () => Promise<unknown>, ok?: string) => Promise<void>;

export default function Schedule({ state, act }: { state: FullState; act: Act }) {
  const byId = new Map(state.activities.map((a) => [a.id, a]));
  const isAdmin = !!lsGet("admin");

  return (
    <section>
      <div className="intro">
        {state.settings.stage === "final"
          ? "🎉 This is our plan! Tap a place to open it in Google Maps."
          : "Live results: the top-voted activity in each slot. The organiser can lock the final pick for each slot."}
      </div>

      {DAYS.map((d) => (
        <div key={d.date} className="plan-day">
          <h2>
            {CITIES[d.city].emoji} {d.label} <span className="muted">· {CITIES[d.city].name}</span>
          </h2>
          {d.note && <p className="muted small-note">{d.note}</p>}
          <div className="timeline">
            {d.slots.map((s) => {
              const def = SLOT_DEFS[s.key];
              if (s.fixed)
                return (
                  <div key={s.id} className="tl-item fixed">
                    <div className="tl-time">
                      {def.emoji} {def.label}
                      <small>{def.time}</small>
                    </div>
                    <div className="tl-card fixed-label">{s.fixed}</div>
                  </div>
                );

              const votes = state.votes[s.id] ?? {};
              const ranked = Object.entries(votes)
                .map(([id, users]) => ({ a: byId.get(id), users }))
                .filter((x): x is { a: Activity; users: string[] } => !!x.a && x.users.length > 0)
                .sort((x, y) => y.users.length - x.users.length);
              const locked = state.finals[s.id] ? byId.get(state.finals[s.id]) : undefined;
              const top = ranked[0];
              const tie = !locked && ranked.length > 1 && ranked[1].users.length === top.users.length;
              const pick = locked ?? top?.a;

              return (
                <div key={s.id} className="tl-item">
                  <div className="tl-time">
                    {def.emoji} {def.label}
                    <small>{def.time}</small>
                  </div>
                  <div className="tl-card">
                    {pick ? (
                      <a className="tl-pick" href={mapsUrl(pick)} target="_blank" rel="noreferrer">
                        <Photo a={pick} className="thumb" />
                        <div>
                          <div className="opt-title">
                            {locked && "🔒 "}
                            {pick.title}
                          </div>
                          <div className="opt-meta">
                            ⏱ {fmtDuration(pick.durationMin)}
                            {!locked && top && ` · ${top.users.length} vote${top.users.length > 1 ? "s" : ""}`}
                            {tie && <span className="tie"> · tie with {ranked.filter((r) => r.users.length === top.users.length).length - 1} other</span>}
                          </div>
                        </div>
                      </a>
                    ) : (
                      <span className="muted">Free time · no votes yet</span>
                    )}
                    {!locked && ranked.length > 1 && (
                      <div className="runners">
                        Also: {ranked.slice(1, 4).map((r) => `${r.a.title} (${r.users.length})`).join(" · ")}
                      </div>
                    )}
                    {isAdmin && state.adminEnabled && (
                      <select
                        className="lock"
                        value={state.finals[s.id] ?? ""}
                        onChange={(e) =>
                          act(() => api("/api/admin", { method: "POST", body: { action: "final", slotId: s.id, activityId: e.target.value || null } }), "Updated")
                        }
                      >
                        <option value="">Auto (top voted)</option>
                        {state.activities
                          .filter((a) => a.city === s.city)
                          .sort((a, b) => (votes[b.id]?.length ?? 0) - (votes[a.id]?.length ?? 0))
                          .map((a) => (
                            <option key={a.id} value={a.id}>
                              🔒 {a.title} ({votes[a.id]?.length ?? 0})
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
