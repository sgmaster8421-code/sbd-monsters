# Hevy Labs submission draft — SBD Monsters

Status: DRAFT. Do not submit until the user confirms the full text.
Placeholders to fill after deployment: https://sbd-monsters-auth.sbd-monsters.workers.dev, [REPO_URL],
screenshot file names, contact email confirmation.

---

**Project name:** SBD Monsters

**Main award category:** Best Niche Solution
(Also automatically considered for Community Choice and Staff Favorite.)

**One-line description:**
Your squat, bench and deadlift raise a monster — SBD Monsters turns Hevy
history into a 3D monster that evolves with your strength and consistency.

**Live link:**
https://muse.ai/s/sbd-monsters-xgxn6xjxdxbxofxjxpq/DZJlkgSH1CFADcRBl0N2UdDidyAcxIh6uZgKMM-O5DQ

**Repository:** [REPO_URL]

**Screenshots:** 3 attached (monster evolution / SBD physique balance /
program + badges). See docs/screenshots/README.md.

**What it does:**
Strength training is lonely. Outside a competition platform, months of effort
are invisible — there is no scoreboard for showing up. SBD Monsters makes
everyday effort visible by turning your Hevy history into a living monster.

- Choose from 9 monster species (including female-oriented avatars), each
  with a 5-stage evolution line. Evolution requires both body-weight-relative
  SBD strength and training continuation weeks, and the monster grows
  continuously between evolutions — shape changes, not just size: posture,
  shoulders, horns, wings, tails and armour develop stage by stage.
- Your SBD balance is written on its body. A strong bench builds chest,
  shoulders and arms; a strong deadlift builds back and glutes with a
  hinged posture; a strong squat builds thighs and a wide stance. Same
  species, same level, different silhouette — your weak lift is visible too.
- It auto-selects a suitable SBD program from well-known templates based on
  level, weekly days and goal, fills in accessory work most lifters are
  unsure about, and adjusts next week from completion rate and RPE.
- Badges for small wins — weight PRs, rep PRs, streaks — because visible
  rewards keep people training.
- Muscle-group heatmap shows where your SBD work is actually landing.
- English by default with a Japanese toggle. Premium skins are shown as a
  concept preview; no payment is processed in this entry.

**How it integrates with Hevy:**
OAuth 2.0 authorization-code flow, read-only scopes `read-workout`,
`read-body-measurement`, `read-profile`. A small serverless endpoint
(Cloudflare Workers) exchanges the code so the client secret never reaches
the browser, fetches workouts and body measurements, computes best estimated
1RMs (Epley, warm-ups excluded), session count, active weeks and latest body
weight, and returns only that summary to drive the monster. Nothing is stored
server-side; the access token lives only in the browser session and the
refresh token is never sent to the browser. Rankings/rivals/feed in this
entry use demo data; sharing real results with other users would be opt-in
only under Hevy integration approval, per the Developer Terms.

**Testing instructions for judges:**
1. Open the live link. Click **Try demo data** to explore instantly with a
   sample lifter (S180/B120/D220, 78 weeks) — evolution stages, physique
   presets (balanced / squat / bench / deadlift specialised), program,
   badges, rivals and boss battle all work without an account.
2. Click **Connect with Hevy**, read the consent explanation, approve on
   Hevy's consent screen with your own account. Your monster is generated
   from your real SBD bests, continuation weeks and body weight.
3. Switch species and evolution stages to see shape morphing; use the
   physique presets to compare silhouettes at the same total.
4. No Hevy Pro needed to test as a connected user. If your account has no
   barbell squat/bench/deadlift sets yet, demo data shows the full experience.

**Privacy / technical notes:**
Read-only; no server-side storage of Hevy data; no sale, advertising,
cross-user statistics, or AI training on user data. Body weight is used only
for body-weight-relative evolution after explicit in-app consent plus Hevy
OAuth consent; disconnecting in Hevy ("Apps and AI plugins") ends access
immediately. Privacy notice is in the repository (docs/privacy.md). Auth
server health check: https://sbd-monsters-auth.sbd-monsters.workers.dev/health.

**Contact email:** sgmaster8421@gmail.com

**Team / entrant:** Individual entry.

---

## Form-field checklist (from official rules)

- [x] Project info + integration description (above)
- [x] Main category: Best Niche Solution
- [x] Working link (live link above)
- [x] Testing instructions (above)
- [ ] Repository link — after GitHub repo creation
- [ ] Three screenshots — after capture
- [x] Privacy/technical info (above + docs/privacy.md)
- [ ] Confirm contact email with user before submitting
- [ ] No secrets/tokens anywhere in submission (checked: none)
