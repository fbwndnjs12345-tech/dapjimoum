import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const defaultOrigins = new Set(["https://dapjimoum.pages.dev", "http://localhost:5173"]);
function json(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
  } });
}
async function hashIp(value: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async req => {
  const origin = req.headers.get("origin") ?? "";
  const extraOrigins = (Deno.env.get("APP_ALLOWED_ORIGINS") ?? "").split(",").map(v => v.trim()).filter(Boolean);
  if (![...defaultOrigins, ...extraOrigins].includes(origin)) return new Response("Forbidden origin", { status: 403 });
  if (req.method === "OPTIONS") return new Response("ok", { headers: {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
  } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!ip) return json({ error: "Unable to validate request source" }, 400, origin);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400, origin); }
  const linkId = typeof body.link_id === "string" ? body.link_id : "";
  const clickId = typeof body.click_id === "string" ? body.click_id : "";
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuid.test(linkId) || !uuid.test(clickId)) return json({ error: "Invalid click identifiers" }, 400, origin);
  const url = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return json({ error: "Click tracking unavailable" }, 503, origin);
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const { data: allowed, error: rateError } = await admin.rpc("consume_submission_rate_limit", {
      p_ip_hash: await hashIp("click:" + ip, key), p_limit: 120, p_window_seconds: 60,
    });
    if (rateError) throw rateError;
    if (!allowed) return json({ error: "Too many click events" }, 429, origin);
    const { data: link, error: linkError } = await admin.from("answer_links").select("id").eq("id", linkId).maybeSingle();
    if (linkError) throw linkError;
    if (!link) return json({ error: "Answer link not found" }, 404, origin);
    const { data: count, error } = await admin.rpc("record_answer_link_click", { p_link_id: linkId, p_click_id: clickId });
    if (error) throw error;
    return json({ success: true, click_count: Number(count) }, 200, origin);
  } catch (error) {
    console.error("click tracking failed", error);
    return json({ error: "Click event could not be recorded" }, 500, origin);
  }
});
