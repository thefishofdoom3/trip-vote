"use client";

import { useCallback, useEffect, useState } from "react";
import { TRIP_DATES, TRIP_NAME } from "@/lib/trip";
import type { Activity, TripState } from "@/lib/types";
import { api, ApiError, lsGet, lsSet } from "./client";
import Ideas from "./Ideas";
import IdeaForm from "./IdeaForm";
import Vote from "./Vote";
import Schedule from "./Schedule";
import Admin from "./Admin";

export type FullState = TripState & { passcodeRequired: boolean; adminEnabled: boolean };
type Tab = "ideas" | "vote" | "plan";

export default function App() {
  const [state, setState] = useState<FullState | null>(null);
  const [needCode, setNeedCode] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [tab, setTab] = useState<Tab>("ideas");
  const [editing, setEditing] = useState<Activity | "new" | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    try {
      const s = await api<FullState>("/api/state");
      setState(s);
      setNeedCode(false);
      setError("");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setNeedCode(true);
      else setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    setName(lsGet("name"));
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 8000);
    return () => clearInterval(t);
  }, [load]);

  // jump to the right tab when the stage changes
  const stage = state?.settings.stage;
  useEffect(() => {
    if (stage === "vote") setTab("vote");
    if (stage === "final") setTab("plan");
  }, [stage]);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2500);
  };

  /** Run a mutation, then refresh. Shows errors as a toast. */
  const act = useCallback(
    async (fn: () => Promise<unknown>, ok?: string) => {
      try {
        await fn();
        if (ok) flash(ok);
      } catch (e) {
        flash((e as Error).message);
      }
      await load();
    },
    [load]
  );

  if (needCode) return <CodeGate onDone={load} />;
  if (!name) return <NameGate onDone={(n) => setName(n)} />;
  if (!state)
    return (
      <div className="center-screen">
        <div className="loader" />
        {error && <p className="muted">{error}</p>}
      </div>
    );

  const stageLabel = { propose: "Stage 1 · Add ideas", vote: "Stage 2 · Voting open", final: "Plan locked 🎉" }[state.settings.stage];

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-inner">
          <div className="hero-top">
            <span className={`stage-pill ${state.settings.stage}`}>{stageLabel}</span>
            <button className="ghost small" onClick={() => setShowAdmin(true)} title="Admin">
              ⚙️
            </button>
          </div>
          <h1>{TRIP_NAME}</h1>
          <p className="hero-sub">
            {TRIP_DATES} · 🌲 Đà Lạt (28–29) → 🏖️ Phan Thiết (30/12 – 1/1)
          </p>
          <p className="hero-user">
            Hi <b>{name}</b> ·{" "}
            <button
              className="link"
              onClick={() => {
                lsSet("name", "");
                setName("");
              }}
            >
              not you?
            </button>
          </p>
        </div>
        <nav className="tabs">
          {(
            [
              ["ideas", `💡 Ideas (${state.activities.length})`],
              ["vote", "🗳️ Vote"],
              ["plan", "📅 Plan"],
            ] as [Tab, string][]
          ).map(([k, l]) => (
            <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
              {l}
            </button>
          ))}
        </nav>
      </header>

      {state.storage === "memory" && (
        <div className="banner warn">
          ⚠️ No database connected — data resets when the server restarts. Add Upstash Redis in Vercel (see README).
        </div>
      )}

      <main>
        {tab === "ideas" && <Ideas state={state} user={name} act={act} onEdit={setEditing} />}
        {tab === "vote" && <Vote state={state} user={name} act={act} goIdeas={() => setTab("ideas")} />}
        {tab === "plan" && <Schedule state={state} act={act} />}
      </main>

      {tab === "ideas" && state.settings.stage !== "final" && (
        <button className="fab" onClick={() => setEditing("new")}>
          ＋ Add idea
        </button>
      )}

      {editing && (
        <IdeaForm
          initial={editing === "new" ? null : editing}
          user={name}
          onClose={() => setEditing(null)}
          onSaved={async (msg) => {
            setEditing(null);
            flash(msg);
            await load();
          }}
          onDelete={
            editing !== "new"
              ? () =>
                  act(
                    () => api(`/api/activities?id=${encodeURIComponent(editing.id)}&user=${encodeURIComponent(name)}`, { method: "DELETE" }),
                    "Deleted"
                  ).then(() => setEditing(null))
              : undefined
          }
        />
      )}

      {showAdmin && <Admin state={state} act={act} onClose={() => setShowAdmin(false)} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function NameGate({ onDone }: { onDone: (n: string) => void }) {
  const [v, setV] = useState("");
  return (
    <div className="center-screen gate">
      <div className="gate-card">
        <div className="gate-emoji">🌲 → 🏖️</div>
        <h1>{TRIP_NAME}</h1>
        <p className="muted">{TRIP_DATES}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = v.replace(/[|]/g, "").trim().slice(0, 32);
            if (!n) return;
            lsSet("name", n);
            onDone(n);
          }}
        >
          <label>What should the group call you?</label>
          <input autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder="Your name / nickname" />
          <button className="primary" type="submit">
            Let&apos;s go
          </button>
        </form>
      </div>
    </div>
  );
}

function CodeGate({ onDone }: { onDone: () => void }) {
  const [v, setV] = useState("");
  return (
    <div className="center-screen gate">
      <div className="gate-card">
        <div className="gate-emoji">🔒</div>
        <h1>Group passcode</h1>
        <p className="muted">Ask the organiser for the trip passcode.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lsSet("code", v.trim());
            onDone();
          }}
        >
          <input autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder="Passcode" />
          <button className="primary" type="submit">
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}
