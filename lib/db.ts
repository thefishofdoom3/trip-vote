import { Redis } from "@upstash/redis";
import { SEED_ACTIVITIES } from "./seed";
import type { Activity, Settings, TripState } from "./types";

/*
  Storage: Upstash Redis (add it from Vercel → Storage → Marketplace → Upstash Redis).
  Vercel injects KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_*).
  Without those env vars, an in-memory store is used (fine for local testing only).
*/

const P = "trip:";
const K = {
  activities: P + "activities", // hash id -> JSON
  likes: P + "likes", // hash "activityId|user" -> 1
  votes: P + "votes", // hash "slotId|activityId|user" -> 1
  finals: P + "finals", // hash slotId -> activityId
  settings: P + "settings", // string JSON
  seeded: P + "seeded",
};

interface Store {
  kind: "redis" | "memory";
  hgetall(key: string): Promise<Record<string, string>>;
  hset(key: string, field: string, value: string): Promise<void>;
  hsetnx(key: string, field: string, value: string): Promise<void>;
  hdel(key: string, field: string): Promise<void>;
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  del(key: string): Promise<void>;
}

function makeStore(): Store {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    // automaticDeserialization off: we store plain strings and parse ourselves
    const r = new Redis({ url, token, automaticDeserialization: false });
    return {
      kind: "redis",
      async hgetall(key) {
        return ((await r.hgetall(key)) as Record<string, string> | null) ?? {};
      },
      async hset(key, field, value) {
        await r.hset(key, { [field]: value });
      },
      async hsetnx(key, field, value) {
        await r.hsetnx(key, field, value);
      },
      async hdel(key, field) {
        await r.hdel(key, field);
      },
      async get(key) {
        return ((await r.get(key)) as string | null) ?? null;
      },
      async set(key, value) {
        await r.set(key, value);
      },
      async del(key) {
        await r.del(key);
      },
    };
  }
  const g = globalThis as unknown as { __tripMem?: Map<string, unknown> };
  const mem = (g.__tripMem ??= new Map());
  const hash = (k: string) => {
    if (!mem.has(k)) mem.set(k, {});
    return mem.get(k) as Record<string, string>;
  };
  return {
    kind: "memory",
    async hgetall(k) {
      return { ...hash(k) };
    },
    async hset(k, f, v) {
      hash(k)[f] = v;
    },
    async hsetnx(k, f, v) {
      const h = hash(k);
      if (!(f in h)) h[f] = v;
    },
    async hdel(k, f) {
      delete hash(k)[f];
    },
    async get(k) {
      return (mem.get(k) as string) ?? null;
    },
    async set(k, v) {
      mem.set(k, v);
    },
    async del(k) {
      mem.delete(k);
    },
  };
}

const store = makeStore();

const SEP = "|";

export async function seedIfNeeded(force = false) {
  if (!force && (await store.get(K.seeded))) return;
  await Promise.all(SEED_ACTIVITIES.map((a) => store.hsetnx(K.activities, a.id, JSON.stringify(a))));
  await store.set(K.seeded, "1");
}

export async function getState(): Promise<TripState> {
  await seedIfNeeded();
  const [acts, likesRaw, votesRaw, finals, settingsRaw] = await Promise.all([
    store.hgetall(K.activities),
    store.hgetall(K.likes),
    store.hgetall(K.votes),
    store.hgetall(K.finals),
    store.get(K.settings),
  ]);

  const activities: Activity[] = Object.values(acts)
    .map((s) => {
      try {
        return (typeof s === "string" ? JSON.parse(s) : s) as Activity;
      } catch {
        return null;
      }
    })
    .filter((a): a is Activity => !!a)
    .sort((a, b) => a.createdAt - b.createdAt);

  const likes: TripState["likes"] = {};
  for (const f of Object.keys(likesRaw)) {
    const [aid, user] = f.split(SEP);
    (likes[aid] ??= []).push(user);
  }

  const votes: TripState["votes"] = {};
  for (const f of Object.keys(votesRaw)) {
    const [slot, aid, user] = f.split(SEP);
    ((votes[slot] ??= {})[aid] ??= []).push(user);
  }

  let settings: Settings = { stage: "propose" };
  if (settingsRaw) {
    try {
      settings = { ...settings, ...(typeof settingsRaw === "string" ? JSON.parse(settingsRaw) : settingsRaw) };
    } catch {}
  }

  return { settings, activities, likes, votes, finals, storage: store.kind };
}

export async function getActivity(id: string): Promise<Activity | null> {
  const all = await store.hgetall(K.activities);
  const raw = all[id];
  if (!raw) return null;
  return typeof raw === "string" ? JSON.parse(raw) : (raw as unknown as Activity);
}

export async function saveActivity(a: Activity) {
  await store.hset(K.activities, a.id, JSON.stringify(a));
}

export async function deleteActivity(id: string) {
  await store.hdel(K.activities, id);
}

export async function setLike(activityId: string, user: string, on: boolean) {
  const f = [activityId, user].join(SEP);
  if (on) await store.hset(K.likes, f, "1");
  else await store.hdel(K.likes, f);
}

export async function setVote(slotId: string, activityId: string, user: string, on: boolean) {
  const f = [slotId, activityId, user].join(SEP);
  if (on) await store.hset(K.votes, f, "1");
  else await store.hdel(K.votes, f);
}

export async function setFinal(slotId: string, activityId: string | null) {
  if (activityId) await store.hset(K.finals, slotId, activityId);
  else await store.hdel(K.finals, slotId);
}

export async function setSettings(s: Settings) {
  await store.set(K.settings, JSON.stringify(s));
}

export async function resetVotes() {
  await store.del(K.votes);
  await store.del(K.finals);
}
