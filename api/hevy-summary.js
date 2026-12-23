import { cors, json, summarize } from "./_hevy.js";

async function hevyGet(path, token) {
  const res = await fetch(`https://api.hevyapp.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`hevy_${res.status}`);
  return res.json();
}

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
  const token = req.body?.access_token;
  if (!token) return json(res, 400, { error: "missing_access_token" });

  try {
    const workouts = [];
    // pageSize max is 10; 30 pages = latest 300 workouts, ample for judging
    // and for SBD bests / continuation on most accounts.
    for (let page = 1; page <= 30; page += 1) {
      const data = await hevyGet(`/v1/workouts?page=${page}&pageSize=10`, token);
      workouts.push(...(data.workouts || []));
      if (page >= (data.page_count || 1)) break;
    }
    const [measurementsData, profile] = await Promise.all([
      hevyGet("/v1/body_measurements?page=1&pageSize=10", token).catch(() => ({})),
      hevyGet("/v1/user/info", token).catch(() => ({})),
    ]);
    const measurements = measurementsData.body_measurements || measurementsData.measurements || [];
    return json(res, 200, summarize(workouts, measurements, profile));
  } catch {
    return json(res, 502, { error: "hevy_api_failed" });
  }
}
