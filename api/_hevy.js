const ALLOWED_ORIGIN = "https://muse.ai";

export function cors(req, res) {
  const origin = req.headers.origin || "";
  if (origin === ALLOWED_ORIGIN) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
}

export function json(res, status, body) {
  res.status(status).json(body);
}

// Hevy exercise titles vary: built-ins ("Squat (Barbell)"), custom names,
// and Japanese titles. Match broadly but exclude variants that are not the
// competition lift (front/goblet/box squat, incline/close-grip bench, RDL...).
const LIFTS = {
  squat: [
    /^(back )?squat( \(barbell\))?$/i,
    /スクワット/,
  ],
  bench: [
    /^bench press( \(barbell\))?$/i,
    /ベンチプレス/,
  ],
  deadlift: [
    /^(sumo )?deadlift( \(barbell\))?$/i,
    /デッドリフト/,
  ],
};
const EXCLUDE = /front|goblet|box|hack|bulgarian|split|incline|decline|close|floor|romanian|stiff|deficit|pause|tempo|フロント|ゴブレット|インクライン|デクライン|ナロー|ルーマニアン/i;

export function e1rm(weightKg, reps) {
  if (!weightKg || !reps) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + Math.min(reps, 12) / 30);
}

export function summarize(workouts, measurements, profile) {
  const best = { squat: 0, bench: 0, deadlift: 0 };
  const bestSet = { squat: null, bench: null, deadlift: null };
  let totalVolumeKg = 0;
  const dates = [];
  const activeWeeks = new Set();

  for (const workout of workouts || []) {
    const start = workout.start_time || workout.created_at;
    if (start) {
      const d = new Date(start);
      if (!Number.isNaN(d.getTime())) {
        dates.push(d);
        const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
        const day = (monday.getUTCDay() + 6) % 7;
        monday.setUTCDate(monday.getUTCDate() - day);
        activeWeeks.add(monday.toISOString().slice(0, 10));
      }
    }
    for (const exercise of workout.exercises || []) {
      const title = exercise.title || "";
      const lift = EXCLUDE.test(title)
        ? null
        : Object.keys(LIFTS).find((key) => LIFTS[key].some((re) => re.test(title.trim())));
      for (const set of exercise.sets || []) {
        if (set.type === "warmup") continue;
        const weight = Number(set.weight_kg) || 0;
        const reps = Number(set.reps) || 0;
        totalVolumeKg += weight * reps;
        if (lift) {
          const est = e1rm(weight, reps);
          if (est > best[lift]) {
            best[lift] = Math.round(est * 10) / 10;
            bestSet[lift] = { title, weight_kg: weight, reps, date: start || null };
          }
        }
      }
    }
  }

  dates.sort((a, b) => a - b);
  const spanWeeks = dates.length
    ? Math.max(1, Math.round((dates[dates.length - 1] - dates[0]) / (7 * 24 * 3600 * 1000)) + 1)
    : 0;
  const latestMeasurement = [...(measurements || [])]
    .filter((m) => m && m.weight_kg)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];

  return {
    username: profile?.username || null,
    profile_pic: profile?.profile_pic || null,
    squat_kg: best.squat,
    bench_kg: best.bench,
    deadlift_kg: best.deadlift,
    total_kg: Math.round((best.squat + best.bench + best.deadlift) * 10) / 10,
    best_sets: bestSet,
    sessions: (workouts || []).length,
    active_weeks: activeWeeks.size,
    span_weeks: spanWeeks,
    continuation_weeks: activeWeeks.size,
    total_volume_kg: Math.round(totalVolumeKg),
    body_weight_kg: latestMeasurement ? Number(latestMeasurement.weight_kg) : null,
    first_workout: dates[0]?.toISOString() || null,
    latest_workout: dates[dates.length - 1]?.toISOString() || null,
  };
}
