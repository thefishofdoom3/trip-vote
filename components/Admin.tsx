"use client";

import { useState } from "react";
import type { Stage } from "@/lib/types";
import type { FullState } from "./App";
import { api, lsGet, lsSet } from "./client";

type Act = (fn: () => Promise<unknown>, ok?: string) => Promise<void>;

export default function Admin({ state, act, onClose }: { state: FullState; act: Act; onClose: () => void }) {
  const [code, setCode] = useState(lsGet("admin"));
  const [ok, setOk] = useState(!!lsGet("admin"));
  const [err, setErr] = useState("");

  const login = async () => {
    lsSet("admin", code.trim());
    try {
      await api("/api/admin", { method: "POST", body: { action: "check" } });
      setOk(true);
      setErr("");
    } catch (e) {
      lsSet("admin", "");
      setOk(false);
      setErr((e as Error).message);
    }
  };

  const stages: [Stage, string, string][] = [
    ["propose", "1 · Collect ideas", "Everyone adds & likes ideas"],
    ["vote", "2 · Open voting", "Everyone votes per time slot"],
    ["final", "3 · Lock plan", "Show the final schedule"],
  ];

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Organiser</h2>
          <button className="ghost small" onClick={onClose}>
            ✕
          </button>
        </div>

        {!state.adminEnabled && (
          <p className="muted">
            Set an <code>ADMIN_PASSCODE</code> environment variable in Vercel to enable organiser controls.
          </p>
        )}

        {state.adminEnabled && !ok && (
          <>
            <label>Admin passcode</label>
            <div className="row">
              <input type="password" value={code} onChange={(e) => setCode(e.target.value)} />
              <button className="primary" onClick={login}>
                Unlock
              </button>
            </div>
            {err && <p className="error">{err}</p>}
          </>
        )}

        {state.adminEnabled && ok && (
          <>
            <label>Trip stage</label>
            <div className="stage-list">
              {stages.map(([s, t, d]) => (
                <button
                  key={s}
                  className={`stage-btn ${state.settings.stage === s ? "on" : ""}`}
                  onClick={() => act(() => api("/api/admin", { method: "POST", body: { action: "stage", stage: s } }), "Stage updated")}
                >
                  <b>{t}</b>
                  <span>{d}</span>
                </button>
              ))}
            </div>
            <p className="hint">In the Plan tab you can now lock the final pick for each slot (useful for ties).</p>

            <label>Maintenance</label>
            <div className="row wrap">
              <button
                className="secondary"
                onClick={() => act(() => api("/api/admin", { method: "POST", body: { action: "reseed" } }), "Restored starter ideas")}
              >
                Restore deleted starter ideas
              </button>
              <button
                className="danger"
                onClick={() =>
                  confirm("Clear ALL votes and locked picks?") &&
                  act(() => api("/api/admin", { method: "POST", body: { action: "resetVotes" } }), "Votes cleared")
                }
              >
                Reset all votes
              </button>
              <button
                className="ghost"
                onClick={() => {
                  lsSet("admin", "");
                  setOk(false);
                  setCode("");
                }}
              >
                Log out
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
