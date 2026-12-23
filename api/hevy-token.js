import { cors, json } from "./_hevy.js";

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });

  const { code, redirect_uri } = req.body || {};
  const clientId = process.env.HEVY_CLIENT_ID;
  const clientSecret = process.env.HEVY_CLIENT_SECRET;
  const expectedRedirect = process.env.HEVY_REDIRECT_URI;
  if (!clientId || !clientSecret || !expectedRedirect) {
    return json(res, 500, { error: "server_not_configured" });
  }
  if (!code || redirect_uri !== expectedRedirect) {
    return json(res, 400, { error: "invalid_request" });
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri,
  });
  const upstream = await fetch("https://hevy.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok || !data.access_token) {
    return json(res, 502, { error: "token_exchange_failed" });
  }
  // Refresh token stays server-side by omission: the browser only receives a
  // short-lived access token for this judging session.
  return json(res, 200, {
    access_token: data.access_token,
    expires_in: data.expires_in || 3600,
    username: data.username || null,
    profile_pic: data.profile_pic || null,
  });
}
