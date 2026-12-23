# SBD Monsters — Privacy notice (Hevy integration)

Last updated: 2026-12-22

## What we access

With your explicit authorization on Hevy's OAuth consent screen, SBD Monsters
requests read-only access to:

- your workouts (`read-workout`) — to find your best squat, bench press and
  deadlift sets, count sessions and active training weeks;
- your body measurements (`read-body-measurement`) — only your latest body
  weight, to compute body-weight-relative strength for monster evolution.
  Body weight can reveal health information; we process it only for this
  feature, only after you explicitly consent in the app and on Hevy's consent
  screen, and you can withdraw at any time by disconnecting;
- your profile (`read-profile`) — username and profile picture, to label your
  monster.

## What we do with it

- A small serverless endpoint exchanges your OAuth code and computes a summary
  (best estimated 1RMs, totals, session/week counts, latest body weight).
- **Nothing is stored on our server.** No database, no logs of workout data.
  The access token is kept only in your browser session and expires within an
  hour; the refresh token never reaches your browser.
- We do not sell Hevy data, use it for advertising, combine it across users
  for statistics, or use it to train AI models.
- Rankings/rivals/feed shown in the app are demo data. Your real results are
  shown only to you unless you later opt in to sharing under a Hevy-approved
  feature, which you can stop at any time.

## Disconnecting and deletion

Disconnect SBD Monsters any time in Hevy under profile settings → "Apps and AI
plugins", or use Disconnect in the app. Access ends immediately. Because we
store nothing server-side, there is no server copy to delete; clearing your
browser session removes the local token and summary.

## Contact

Questions: via the Hevy Labs submission contact email.
