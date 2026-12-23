import { summarize } from "./api/_hevy.js";

function headers(request) {
  const origin = request.headers.get("Origin") || "";
  const h = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    "Content-Type": "application/json",
  };
  // The app page runs inside a sandboxed frame whose origin is opaque ("null")
  // or a muse.ai subdomain, so an exact-origin allowlist blocks real users.
  // No credentials/cookies are used; the OAuth code itself is the secret and
  // redirect_uri is pinned server-side, so reflecting any origin is safe here.
  if (origin) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Vary"] = "Origin";
  }
  return h;
}

function json(request, status, body) {
  return new Response(JSON.stringify(body), { status, headers: headers(request) });
}

async function hevyGet(path, token) {
  const res = await fetch(`https://api.hevyapp.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`hevy_${res.status}`);
  return res.json();
}

async function exchangeAndSummarize(env, code, redirectUri) {
  const upstream = await fetch("https://hevy.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: env.HEVY_CLIENT_ID,
      client_secret: env.HEVY_CLIENT_SECRET,
      redirect_uri: redirectUri,
    }),
  });
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok || !data.access_token) {
    return { ok: false, error: "token_exchange_failed", status: upstream.status };
  }
  const token = data.access_token;
  try {
    const workouts = [];
    for (let page = 1; page <= 30; page += 1) {
      const pageData = await hevyGet(`/v1/workouts?page=${page}&pageSize=10`, token);
      workouts.push(...(pageData.workouts || []));
      if (page >= (pageData.page_count || 1)) break;
    }
    const [measurementsData, profile] = await Promise.all([
      hevyGet("/v1/body_measurements?page=1&pageSize=10", token).catch(() => ({})),
      hevyGet("/v1/user/info", token).catch(() => ({})),
    ]);
    const measurements = measurementsData.body_measurements || measurementsData.measurements || [];
    const summary = summarize(workouts, measurements, profile);
    return {
      ok: true,
      data: {
        squat_kg: summary.squat_kg,
        bench_kg: summary.bench_kg,
        deadlift_kg: summary.deadlift_kg,
        body_weight_kg: summary.body_weight_kg,
        continuation_weeks: summary.continuation_weeks,
        sessions: summary.sessions,
        username: summary.username || data.username || null,
      },
    };
  } catch {
    return { ok: false, error: "hevy_api_failed", status: 502 };
  }
}

function bridgeHtml(payload, appUrl) {
  const payloadJson = JSON.stringify(payload).replace(/</g, "\\u003c");
  const resultB64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const fallback = `${appUrl}${appUrl.includes("?") ? "&" : "?"}hevy_result=${resultB64}&hevy_nonce=${encodeURIComponent(payload.nonce || "")}`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>SBD Monsters — connecting</title></head>
<body style="font-family:system-ui,sans-serif;padding:2rem;text-align:center">
<p>${payload.ok ? "Connected. Returning to SBD Monsters…" : "Connection failed. Returning to SBD Monsters…"}</p>
<script>
var payload = ${payloadJson};
try { if (window.opener) window.opener.postMessage(payload, "*"); } catch (e) {}
setTimeout(function () { location.replace(${JSON.stringify(fallback)}); }, 2500);
</script></body></html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: headers(request) });
    if (url.pathname === "/health") return json(request, 200, { ok: true, service: "sbd-monsters-auth" });

    if (url.pathname === "/bridge" && request.method === "GET") {
      const code = url.searchParams.get("code") || "";
      const redirectUri = url.searchParams.get("redirect_uri") || "";
      const nonce = url.searchParams.get("nonce") || "";
      const appUrl = env.HEVY_REDIRECT_URI || "";
      let payload;
      if (!env.HEVY_CLIENT_ID || !env.HEVY_CLIENT_SECRET || !appUrl) {
        payload = { type: "sbd-hevy-result", nonce, ok: false, error: "server_not_configured", status: 500 };
      } else if (!code || redirectUri !== appUrl) {
        payload = { type: "sbd-hevy-result", nonce, ok: false, error: "invalid_request", status: 400 };
      } else {
        const result = await exchangeAndSummarize(env, code, redirectUri);
        payload = { type: "sbd-hevy-result", nonce, ...result };
      }
      return new Response(bridgeHtml(payload, appUrl), {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
      });
    }

    if (request.method !== "POST") return json(request, 405, { error: "method_not_allowed" });
    const body = await request.json().catch(() => ({}));

    if (url.pathname === "/api/hevy-token") {
      if (!env.HEVY_CLIENT_ID || !env.HEVY_CLIENT_SECRET || !env.HEVY_REDIRECT_URI) {
        return json(request, 500, { error: "server_not_configured" });
      }
      if (!body.code || body.redirect_uri !== env.HEVY_REDIRECT_URI) {
        return json(request, 400, { error: "invalid_request" });
      }
      const upstream = await fetch("https://hevy.com/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code: body.code,
          client_id: env.HEVY_CLIENT_ID,
          client_secret: env.HEVY_CLIENT_SECRET,
          redirect_uri: body.redirect_uri,
        }),
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok || !data.access_token) return json(request, 502, { error: "token_exchange_failed" });
      return json(request, 200, {
        access_token: data.access_token,
        expires_in: data.expires_in || 3600,
        username: data.username || null,
        profile_pic: data.profile_pic || null,
      });
    }

    if (url.pathname === "/api/hevy-summary") {
      if (!body.access_token) return json(request, 400, { error: "missing_access_token" });
      try {
        const workouts = [];
        for (let page = 1; page <= 30; page += 1) {
          const data = await hevyGet(`/v1/workouts?page=${page}&pageSize=10`, body.access_token);
          workouts.push(...(data.workouts || []));
          if (page >= (data.page_count || 1)) break;
        }
        const [measurementsData, profile] = await Promise.all([
          hevyGet("/v1/body_measurements?page=1&pageSize=10", body.access_token).catch(() => ({})),
          hevyGet("/v1/user/info", body.access_token).catch(() => ({})),
        ]);
        const measurements = measurementsData.body_measurements || measurementsData.measurements || [];
        return json(request, 200, summarize(workouts, measurements, profile));
      } catch {
        return json(request, 502, { error: "hevy_api_failed" });
      }
    }

    return json(request, 404, { error: "not_found" });
  },
};
