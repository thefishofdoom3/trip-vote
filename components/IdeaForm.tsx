"use client";

import { useState } from "react";
import { BEST_TIMES, CATEGORIES, CITIES } from "@/lib/trip";
import type { Activity, BestTime, Category, City } from "@/lib/types";
import { api, FoundPhoto, lsGet, searchPhotos } from "./client";
import Photo from "./Photo";

export default function IdeaForm({
  initial,
  user,
  onClose,
  onSaved,
  onDelete,
}: {
  initial: Activity | null;
  user: string;
  onClose: () => void;
  onSaved: (msg: string) => void;
  onDelete?: () => void;
}) {
  const [f, setF] = useState({
    title: initial?.title ?? "",
    city: (initial?.city ?? "dalat") as City,
    category: (initial?.category ?? "sight") as Category,
    durationMin: initial?.durationMin ?? 90,
    bestTime: (initial?.bestTime ?? []) as BestTime[],
    description: initial?.description ?? "",
    price: initial?.price ?? "",
    location: initial?.location ?? "",
    tip: initial?.tip ?? "",
    imageUrl: initial?.imageUrl ?? "",
    imageQuery: initial?.imageQuery ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [photos, setPhotos] = useState<FoundPhoto[] | null>(null);
  const [searching, setSearching] = useState(false);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const find = async () => {
    const q = (f.imageQuery || f.title).trim();
    if (!q) return setErr("Type a title or photo search first");
    setSearching(true);
    const cityWord = f.city === "dalat" ? "Dalat" : "Mui Ne";
    let res = await searchPhotos(`${q} ${cityWord}`, 12);
    if (res.length < 3) res = [...res, ...(await searchPhotos(q, 12))];
    setPhotos(res);
    setSearching(false);
  };

  const save = async () => {
    setBusy(true);
    setErr("");
    try {
      await api("/api/activities", {
        method: initial ? "PUT" : "POST",
        body: { ...f, id: initial?.id, user },
      });
      onSaved(initial ? "Saved ✓" : "Idea added ✓");
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };

  const preview: Activity = {
    id: initial?.id ?? "preview",
    title: f.title || "Preview",
    city: f.city,
    category: f.category,
    description: "",
    durationMin: f.durationMin,
    bestTime: f.bestTime,
    imageUrl: f.imageUrl || undefined,
    imageQuery: f.imageQuery || f.title,
    createdBy: user,
    createdAt: 0,
  };

  const hours = [15, 30, 45, 60, 90, 120, 150, 180, 240, 300, 360, 480];

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{initial ? "Edit idea" : "Add an idea"}</h2>
          <button className="ghost small" onClick={onClose}>
            ✕
          </button>
        </div>

        <label>Title *</label>
        <input value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Sunset at Pogo Beach Club" />

        <label>Where</label>
        <div className="seg">
          {(Object.keys(CITIES) as City[]).map((c) => (
            <button key={c} type="button" className={f.city === c ? "on" : ""} onClick={() => set("city", c)}>
              {CITIES[c].emoji} {CITIES[c].name}
            </button>
          ))}
        </div>

        <label>Type</label>
        <div className="chips">
          {(Object.keys(CATEGORIES) as Category[]).map((c) => (
            <button key={c} type="button" className={f.category === c ? "chip on" : "chip"} onClick={() => set("category", c)}>
              {CATEGORIES[c].emoji} {CATEGORIES[c].label}
            </button>
          ))}
        </div>

        <label>Estimated time there *</label>
        <div className="chips">
          {hours.map((m) => (
            <button key={m} type="button" className={f.durationMin === m ? "chip on" : "chip"} onClick={() => set("durationMin", m)}>
              {m < 60 ? `${m}m` : `${m / 60}h`}
            </button>
          ))}
          <input
            type="number"
            className="mini"
            min={15}
            max={720}
            value={f.durationMin}
            onChange={(e) => set("durationMin", Number(e.target.value))}
          />
          <span className="muted">min</span>
        </div>

        <label>Best time of day</label>
        <div className="chips">
          {(Object.keys(BEST_TIMES) as BestTime[]).map((t) => {
            const on = f.bestTime.includes(t);
            return (
              <button
                key={t}
                type="button"
                className={on ? "chip on" : "chip"}
                onClick={() => set("bestTime", on ? f.bestTime.filter((x) => x !== t) : [...f.bestTime, t])}
              >
                {BEST_TIMES[t]}
              </button>
            );
          })}
        </div>

        <label>Photo</label>
        <div className="photo-row">
          <Photo a={preview} className="preview" />
          <div className="photo-ctrl">
            <input value={f.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} placeholder="Paste an image URL (https://…)" />
            <div className="row">
              <input
                value={f.imageQuery}
                onChange={(e) => set("imageQuery", e.target.value)}
                placeholder="…or search free photos"
              />
              <button type="button" className="secondary" onClick={find} disabled={searching}>
                {searching ? "…" : "🔍 Find"}
              </button>
            </div>
            <p className="hint">Tip: on Google Images, right-click a photo → &quot;Copy image address&quot; and paste it above.</p>
          </div>
        </div>
        {photos && (
          <div className="photo-pick">
            {photos.length === 0 && <p className="muted">No free photos found — try other words or paste a URL.</p>}
            {photos.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.thumb}
                src={p.thumb}
                alt={p.title}
                className={f.imageUrl === p.thumb ? "on" : ""}
                onClick={() => set("imageUrl", p.thumb)}
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
        )}

        <label>Description</label>
        <textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="Why should we go?" />

        <div className="two">
          <div>
            <label>Location / address</label>
            <input value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="Street, area" />
          </div>
          <div>
            <label>Rough cost</label>
            <input value={f.price} onChange={(e) => set("price", e.target.value)} placeholder="~200k / person" />
          </div>
        </div>

        <label>Tip</label>
        <input value={f.tip} onChange={(e) => set("tip", e.target.value)} placeholder="Book ahead, bring a jacket…" />

        {err && <p className="error">{err}</p>}

        <div className="modal-actions">
          {onDelete && (initial?.createdBy === user || !!lsGet("admin")) && (
            <button className="danger" onClick={() => confirm("Delete this idea?") && onDelete()}>
              Delete
            </button>
          )}
          <span style={{ flex: 1 }} />
          <button className="ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" onClick={save} disabled={busy}>
            {busy ? "Saving…" : initial ? "Save" : "Add idea"}
          </button>
        </div>
      </div>
    </div>
  );
}
