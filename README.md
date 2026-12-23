# SBD Monsters

**Your squat, bench and deadlift raise a monster.**

SBD Monsters turns Hevy training history into a living 3D monster. It evolves
through five stages as your body-weight-relative SBD total and your training
continuation grow, and its physique reflects your balance: a strong bench
builds chest and arms, a strong deadlift builds back and glutes, a strong
squat builds legs. Same species, same level, different silhouette.

Built for **Hevy Labs (first edition)**, Best Niche Solution.

## Why

Strength training is lonely. Outside a competition platform, months of effort
are invisible. SBD Monsters makes everyday effort visible: every logged
session feeds your monster, every PR changes its body, and consistency —
not just max weight — drives evolution.

## Try it

- Live app: https://muse.ai/s/sbd-monsters-xgxn6xjxdxbxofxjxpq/DZJlkgSH1CFADcRBl0N2UdDidyAcxIh6uZgKMM-O5DQ
- Click **Try demo data** to explore instantly with a sample lifter, or
  **Connect with Hevy** to raise your own monster from your real history.
- English by default, Japanese toggle included.

## How the Hevy integration works

- OAuth 2.0 authorization-code flow against Hevy, read-only scopes:
  `read-workout`, `read-body-measurement`, `read-profile`.
- The authorization code is exchanged on a small serverless endpoint
  (`worker.js`, Cloudflare Workers free plan) so the client secret never
  reaches the browser or this repository.
- The server fetches workouts and body measurements, computes best estimated
  1RMs for squat / bench / deadlift (Epley, warm-ups excluded), session count,
  active weeks and latest body weight, and returns only that summary.
- Nothing is stored server-side. The access token lives only in the browser
  session; the refresh token is never sent to the browser.
- Rankings, rivals and the effort feed in this entry use demo data. Sharing a
  real user's score with other users is opt-in only and subject to Hevy
  integration approval, per the Hevy API Developer Terms.
- Premium skins shown in the app are a concept preview; no payment is
  processed in this entry.

## Repository layout

- `worker.js` — Cloudflare Worker: `/api/hevy-token`, `/api/hevy-summary`, `/health`
- `api/` — the same endpoints as Vercel-style functions plus shared summary logic
- `tests/` — summary computation tests (`npm test`)
- `docs/` — submission copy, privacy notice, legal/cost check, screenshot list

## Run the auth server yourself

1. Create an OAuth app at https://developers.hevy.com/apps with the scopes
   above and your app's redirect URI.
2. Deploy `worker.js` to Cloudflare Workers (free plan).
3. Set secrets `HEVY_CLIENT_ID`, `HEVY_CLIENT_SECRET`, `HEVY_REDIRECT_URI`
   in the Cloudflare dashboard. Never commit them.

## Privacy

See `docs/privacy.md`. Short version: read-only, no server-side storage, no
sale or advertising use of Hevy data, no AI training on user data.

## Rights

All rights reserved. This repository is published for Hevy Labs judging and
review; no licence to reuse the code, artwork or concept is granted.
