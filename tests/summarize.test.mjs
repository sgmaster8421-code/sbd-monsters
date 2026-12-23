import assert from "node:assert/strict";
import { summarize, e1rm } from "../api/_hevy.js";

assert.equal(e1rm(100, 1), 100);
assert.ok(Math.abs(e1rm(100, 5) - 116.6667) < 0.01);

const summary = summarize(
  [
    {
      start_time: "2026-12-01T10:00:00Z",
      exercises: [
        { title: "Squat (Barbell)", sets: [{ type: "warmup", weight_kg: 60, reps: 5 }, { type: "normal", weight_kg: 140, reps: 3 }] },
        { title: "Bench Press (Barbell)", sets: [{ type: "normal", weight_kg: 100, reps: 1 }] },
      ],
    },
    {
      start_time: "2026-12-15T10:00:00Z",
      exercises: [
        { title: "Deadlift (Barbell)", sets: [{ type: "normal", weight_kg: 180, reps: 2 }] },
        { title: "Leg Press", sets: [{ type: "normal", weight_kg: 200, reps: 10 }] },
      ],
    },
  ],
  [{ date: "2026-12-14", weight_kg: 74 }],
  { username: "tester" },
);

assert.equal(summary.bench_kg, 100);
assert.equal(summary.squat_kg, 154);
assert.equal(summary.deadlift_kg, 192);
assert.equal(summary.total_kg, 446);
assert.equal(summary.sessions, 2);
assert.equal(summary.active_weeks, 2);
assert.equal(summary.body_weight_kg, 74);
console.log("summarize.test.mjs: ok", summary);
