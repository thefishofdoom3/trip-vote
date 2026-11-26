"use client";

import { useMemo, useState } from "react";
import { ALL_SLOTS, CATEGORIES, CITIES, DAYS, SLOT_DEFS, type Slot } from "@/lib/trip";
import type { Activity } from "@/lib/types";
import type { FullState } from "./App";
import { api, fmtDuration } from "./client";
import Photo from "./Photo";

type Act = (fn: () => Promise<unknown>, ok?: string) => Promise<void>;

export default function Vote({ state, user, act, goIdeas }: { state: FullState; user: string; act: Act; goIdeas: () => void }) {
  const [dayIdx, setDayIdx] = useState(0);
  const open = state.settings.stage === "vote";
  const day = DAYS[dayIdx];

  const votable = ALL_SLOTS.filter((s) => !s.fixed);
  const done = votable.filter((s) => Object.values(state.votes[s.id] ?? {}).some((u) => u.includes(user))).length;

  return (
    <section>
      {!open && (
        <div className="intro">
          {state.settings.stage === "propose" ? (
            <>
              🗳️ Voting isn&apos;t open yet — we&apos;re still collecting ideas.{" "}
              <button className="link" onClick={goIdeas}>
                Add or ❤️ ideas
              </button>{" "}
              first. Here&apos;s a preview of the time slots.
            </>
          ) : (
            <>🔒 Voting is closed — check the Plan tab.</>
          )}
        </div>
      )}
      {open && (
        <div className="intro">
          <b>Stage 2:</b> for each time slot, tap every activity you&apos;d be happy doing (you can pick several). Most
          votes wins. You&apos;ve voted in <b>{done}</b> of {votable.length} slots.
          <div className="progress">
            <div style={{ width: `${(done / votable.length) * 100}%` }} />
          </div>
        </div>
      )}

      <div className="day-tabs">
        {DAYS.map((d, i) => (
          <button key={d.date} className={i === dayIdx ? "on" : ""} onClick={() => setDayIdx(i)}>
            <span>{CITIES[d.city].emoji}</span>
            {d.label}
          </button>
        ))}
      </div>

      <div className="day-note">
        <b>{CITIES[day.city].name}</b> · {day.note}
      </div>

      {day.slots.map((s) => (
        <SlotBlock key={s.id} slot={s} state={state} user={user} act={act} open={open} />
      ))}

      <div className="day-nav">
        <button className="ghost" disabled={dayIdx === 0} onClick={() => { setDayIdx(dayIdx - 1); scrollTo(0, 0); }}>
          ← Previous day
        </button>
        <button className="secondary" disabled={dayIdx === DAYS.length - 1} onClick={() => { setDayIdx(dayIdx + 1); scrollTo(0, 0); }}>
          Next day →
        </button>
      </div>
    </section>
  );
}

function SlotBlock({ slot, state, user, act, open }: { slot: Slot; state: FullState; user: string; act: Act; open: boolean }) {
  const [all, setAll] = useState(false);
  const def = SLOT_DEFS[slot.key];
  const votes = state.votes[slot.id] ?? {};

  const ranked = useMemo(() => {
    const score = (a: Activity) => {
      const v = votes[a.id]?.length ?? 0;
      const fit = a.bestTime.some((t) => def.fits.includes(t)) ? 1 : 0;
      const likes = state.likes[a.id]?.length ?? 0;
      return v * 1000 + fit * 100 + likes;
    };
    return state.activities.filter((a) => a.city === slot.city).sort((a, b) => score(b) - score(a));
  }, [state, slot.city, votes, def.fits]);

  if (slot.fixed) {
    return (
      <div className="slot fixed">
        <div className="slot-head">
          <span className="slot-emoji">{def.emoji}</span>
          <div>
            <b>{def.label}</b> <span className="muted">{def.time}</span>
          </div>
        </div>
        <div className="fixed-label">{slot.fixed}</div>
      </div>
    );
  }

  const shown = all ? ranked : ranked.slice(0, 6);
  const total = Object.values(votes).reduce((n, u) => n + u.length, 0);

  return (
    <div className="slot">
      <div className="slot-head">
        <span className="slot-emoji">{def.emoji}</span>
        <div>
          <b>{def.label}</b> <span className="muted">{def.time}</span>
          {slot.city !== DAYS.find((d) => d.slots.includes(slot))?.city && (
            <span className="muted"> · in {CITIES[slot.city].name}</span>
          )}
        </div>
        <span className="slot-count">{total} votes</span>
      </div>
      <div className="options">
        {shown.map((a) => {
          const voters = votes[a.id] ?? [];
          const mine = voters.includes(user);
          const fits = a.bestTime.some((t) => def.fits.includes(t));
          return (
            <button
              key={a.id}
              className={`option ${mine ? "on" : ""}`}
              disabled={!open}
              onClick={() =>
                act(() => api("/api/vote", { method: "POST", body: { slotId: slot.id, activityId: a.id, user, on: !mine } }))
              }
            >
              <Photo a={a} className="thumb" />
              <div className="opt-body">
                <div className="opt-title">{a.title}</div>
                <div className="opt-meta">
                  {CATEGORIES[a.category].emoji} ⏱ {fmtDuration(a.durationMin)}
                  {fits && <span className="fit"> · good time</span>}
                  {(state.likes[a.id]?.length ?? 0) > 0 && <span> · ❤️ {state.likes[a.id].length}</span>}
                </div>
                {voters.length > 0 && <div className="voters">{voters.join(", ")}</div>}
              </div>
              <div className="opt-vote">
                <span className="check">{mine ? "✓" : ""}</span>
                <span className="n">{voters.length || ""}</span>
              </div>
            </button>
          );
        })}
      </div>
      {ranked.length > 6 && (
        <button className="link more" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${ranked.length} options`}
        </button>
      )}
    </div>
  );
}
