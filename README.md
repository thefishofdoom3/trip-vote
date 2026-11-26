# Trip Vote 🌲→🏖️ (Đà Lạt → Phan Thiết, 28/12/2026 – 1/1/2027)

A small group app for planning the trip in two stages:

1. **Ideas** – everyone browses the 81 researched starter ideas, ❤️ favourites, and adds their own (photo, estimated time, best time of day, location, cost, tip).
2. **Vote** – for every time slot (Morning / Lunch / Afternoon / Dinner / Night × 5 days) everyone ticks the activities they'd be happy with. Most votes wins.
3. **Plan** – a live timeline of the winners. The organiser can lock a final pick per slot (e.g. to break ties).

Photos come from Wikimedia Commons automatically (free, no API key needed). Anyone can paste their own image URL or search for a better photo from the Edit screen.

## Deploy to Vercel (about 5 minutes)

1. Push this folder to a GitHub repo, then on vercel.com choose **Add New → Project** and import it. Keep the default settings (Next.js).
2. In the project go to **Storage → Create Database → Upstash (Redis)** (free plan) and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
3. In **Settings → Environment Variables** add:
   - `ADMIN_PASSCODE` – your organiser password (to switch stages and lock picks).
   - `TRIP_PASSCODE` *(optional)* – a shared code friends type once, which keeps strangers out.
4. **Redeploy** (Deployments → ⋯ → Redeploy) so the variables take effect, then share the URL.

Without Redis the app still runs, but it uses memory and loses data on every restart (a yellow banner warns about this).

## Running the trip

- Open the app → ⚙️ → enter `ADMIN_PASSCODE`.
- Stage **1 · Collect ideas** (default) → when everyone has added ideas, switch to **2 · Open voting** → when voting is done, switch to **3 · Lock plan**.
- In the Plan tab (when you're logged in as admin) each slot has a dropdown to lock the final activity.

## Customising

- Days, slots, fixed items (the drive on 30/12, going home on 1/1): `lib/trip.ts`
- Starter ideas: `lib/seed.ts`. After you add new ones and redeploy, go to ⚙️ → "Restore deleted starter ideas" to load them. The same button also brings back starter ideas someone deleted. It never overwrites edits.

## Local dev

```bash
npm install
npm run dev   # http://localhost:3000 (in-memory store unless you copy the env vars into .env.local)
```
