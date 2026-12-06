import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedReasons = new Set([
  "깨진 링크 / 페이지 접속 불가",
  "다른 교재 답지가 연결됨",
  "광고나 이상한 사이트로 연결됨",
  "기타",
]);
const defaultOrigins = new Set(["https://dapjimoum.pages.dev", "http://localhost:5173"]);

function responseJson(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
}

async function hashIp(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  const configuredOrigins = (Deno.env.get("APP_ALLOWED_ORIGINS") ?? "").split(",").map(value => value.trim()).filter(Boolean);
  if (![...defaultOrigins, ...configuredOrigins].includes(origin)) return new Response("Forbidden origin", { status: 403 });

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    } });
  }
  if (req.method !== "POST") return responseJson({ error: "Method not allowed" }, 405, origin);
  if (Number(req.headers.get("content-length") ?? 0) > 8192) return responseJson({ error: "요청 크기가 너무 큽니다." }, 413, origin);

  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!ip) return responseJson({ error: "요청을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요." }, 400, origin);

  let payload: Record<string, unknown>;
  try { payload = await req.json(); } catch { return responseJson({ error: "요청 형식이 올바르지 않습니다." }, 400, origin); }
  const submissionType = payload.submission_type;
  if (submissionType !== "book_request" && submissionType !== "link_report") return responseJson({ error: "지원하지 않는 요청 유형입니다." }, 400, origin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return responseJson({ error: "접수 서비스를 사용할 수 없습니다." }, 503, origin);
  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    const { data: allowed, error: rateError } = await admin.rpc("consume_submission_rate_limit", {
      p_ip_hash: await hashIp(ip, serviceRoleKey), p_limit: 4, p_window_seconds: 900,
    });
    if (rateError) throw rateError;
    if (!allowed) return responseJson({ error: "요청이 너무 많습니다. 15분 후 다시 시도해 주세요." }, 429, origin);

    if (submissionType === "book_request") {
      const bookTitle = typeof payload.book_title === "string" ? payload.book_title.trim() : "";
      const publisher = typeof payload.publisher === "string" ? payload.publisher.trim() : "";
      if (!bookTitle || bookTitle.length > 200 || publisher.length > 120) {
        return responseJson({ error: "교재명은 필수이며 200자 이내, 출판사는 120자 이내로 입력해 주세요." }, 400, origin);
      }
      const { error } = await admin.from("user_submissions").insert({
        submission_type: "book_request", book_title: bookTitle, publisher: publisher || null,
      });
      if (error) throw error;
    } else {
      const linkId = typeof payload.answer_link_id === "string" ? payload.answer_link_id : "";
      const reason = typeof payload.reason === "string" ? payload.reason : "";
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(linkId) || !allowedReasons.has(reason)) {
        return responseJson({ error: "신고 대상 또는 사유가 올바르지 않습니다." }, 400, origin);
      }
      const { data: link, error: linkError } = await admin.from("answer_links").select("id,book_id,title,url").eq("id", linkId).maybeSingle();
      if (linkError) throw linkError;
      if (!link || !link.book_id || !/^https?:\/\//i.test(link.url)) return responseJson({ error: "신고 대상 링크를 찾을 수 없습니다." }, 404, origin);
      const { data: book, error: bookError } = await admin.from("books").select("title").eq("id", link.book_id).maybeSingle();
      if (bookError) throw bookError;
      const { error } = await admin.from("user_submissions").insert({
        submission_type: "link_report",
        book_title: book?.title ?? link.title,
        answer_link_id: link.id,
        answer_link_title: String(link.title).slice(0, 300),
        reason,
        details: String(link.url).slice(0, 1000),
      });
      if (error) throw error;
    }
    return responseJson({ success: true }, 201, origin);
  } catch (error) {
    console.error("submission intake failed", error);
    return responseJson({ error: "요청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }, 500, origin);
  }
});
