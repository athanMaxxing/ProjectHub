# ProjectHub

Personal project dashboard: one card per project (status, next step, open tasks), notes and a task list per
project, and an Inbox for quick ideas. Vite + React, Tailwind CSS, Supabase. Deploys to GitHub Pages.

It uses the same Supabase project as DashMaxx, so your DashMaxx login works here. Each user only sees their own rows.

## Setup

1. Run [`supabase/schema.sql`](supabase/schema.sql) in Supabase → SQL Editor (safe to re-run).
2. `.env.local` holds `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (copied from DashMaxx).
3. `npm install`, then `npm run dev` and open http://localhost:5173/ProjectHub/
4. Log in, then press **Add my 5 projects** to start.

## Deploy

1. Create an empty GitHub repo named `ProjectHub`, then:
   ```
   git init
   git add .
   git commit -m "ProjectHub"
   git branch -M main
   git remote add origin https://github.com/athanMaxxing/ProjectHub.git
   git push -u origin main
   ```
2. `npm run deploy` builds to `dist/` and pushes it to the `gh-pages` branch.
3. In the repo: Settings → Pages → branch `gh-pages`. The site lives at https://athanmaxxing.github.io/ProjectHub/.

The anon key is baked into the bundle at build time (it's public by design; RLS protects the data).
