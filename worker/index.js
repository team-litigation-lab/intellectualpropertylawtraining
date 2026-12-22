/* ============================================================
   🤖 The autograders' Worker: serves the course and grades written work with Claude

   POST /api/grade  {kind: "note", day, id, answer, taskScore}   → the AI Grader on a Skill Activity's work note
                    {kind: "takeaway", day, id, answer}            → a Knowledge Check Takeaway (id = its index)
   The page sends only the trainee's answer and which item it answers; the rubric, the case file and the answer key are
   read here from data/course.js, and the prompt is built by grading.js (the same file the page uses), so the endpoint
   grades this course's work and nothing else.
   Replies {ok: true, result} (result as grading.js cleanNote / cleanTakeaway keep it, the score worked out here), or
   {ok: false, error, retry}: not_configured (no ANTHROPIC_API_KEY and no AI_GATEWAY_SECRET: the page falls back to self-assessment), busy
   (rate limited or Claude overloaded: the page retries later by itself), bad_request, incomplete.
   Claude: the official SDK, model ANTHROPIC_MODEL or claude-opus-5-5, effort medium, structured outputs (the JSON schemas
   in grading.js), server-side fallbacks on a refusal. One call per grading (maxRetries 0); the page owns retries.
   Every other /api/ route (the Portal sign-in, the admin password, the trainees' records for the standard LSH Scorecard)
   is worker/lsh-storage.js's, on the LSH_KV binding (wrangler.json).
   Everything else is the static site (assets). The key is a Worker secret: never in the repo, never returned or logged.
   ============================================================ */
import "./window-shim.js";
import "../data/course.js";
import "../grading.js";
import Anthropic from "@anthropic-ai/sdk";
import { handleLsh } from "./lsh-storage.js";   // 🔐 the Portal sign-in, the trainees' records and Admin (the standard LSH Scorecard)

const G = globalThis.LSH_GRADING, COURSE = globalThis.COURSE || { days: [] };
const DEFAULT_MODEL = "claude-opus-5-5";
const MAX_ANSWER = 6000, WINDOW_MS = 60 * 60 * 1000, PER_WINDOW = 60;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const fail = (error, status, retry = false) => json({ ok: false, error, retry }, status);

// best-effort per-address limit (one Worker instance's memory): stops one browser from running up the bill
const hits = new Map();
function limited(ip) {
  const now = Date.now(), h = hits.get(ip) || { start: now, n: 0 };
  if (now - h.start > WINDOW_MS) { h.start = now; h.n = 0; }
  h.n++; hits.set(ip, h);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k);
  return h.n > PER_WINDOW;
}

let client = null, clientKey = "";
function clientFor(key) {
  if (!client || clientKey !== key) { client = new Anthropic({ apiKey: key, maxRetries: 0 }); clientKey = key; }
  return client;
}

/* 🔑 Is the key Claude would grade with really accepted? /api/grade/status used to report "connected" whenever ANTHROPIC_API_KEY
   was non-empty, so an expired or revoked key showed as connected in Admin while every grading fell back to self-assessment.
   It is now checked with the cheapest authenticated call there is (GET /v1/models: no tokens, no cost) and the answer kept a
   few minutes, so Admin page loads don't each ask. States: "connected", "refused" (401/403: replace the secret), "unchecked"
   (Claude couldn't be reached or answered oddly: that says nothing about the key, so it is never reported as refused and is
   kept for less time). A grading refused for the key marks it refused at once. The cache is keyed by a digest of the key, so a
   replaced key is checked afresh; the key itself is never logged or returned. */
const KEY_OK_MS = 5 * 60 * 1000, KEY_UNCHECKED_MS = 30 * 1000;
let keyCheck = null;   // { digest, state, at }
async function keyDigest(key) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function keyState(key) {
  const digest = await keyDigest(key), now = Date.now();
  if (keyCheck && keyCheck.digest === digest && now - keyCheck.at < (keyCheck.state === "unchecked" ? KEY_UNCHECKED_MS : KEY_OK_MS)) return keyCheck.state;
  let state = "unchecked";
  try {
    const res = await fetch("https://api.anthropic.com/v1/models?limit=1", {
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01" }, signal: AbortSignal.timeout(8000) });
    state = res.ok ? "connected" : res.status === 401 || res.status === 403 ? "refused" : "unchecked";
  } catch (e) { state = "unchecked"; }
  keyCheck = { digest, state, at: Date.now() };
  return state;
}
async function markKey(key, state) { keyCheck = { digest: await keyDigest(key), state, at: Date.now() }; }
async function gradeStatus(env) {
  const key = String(env.ANTHROPIC_API_KEY || "").trim();
  if (key) {
    const state = await keyState(key);
    return json({ ok: true, configured: state !== "refused", via: "claude", state });
  }
  if (gatewayOn(env)) return json({ ok: true, configured: true, via: "portal-gateway", state: "gateway" });
  return json({ ok: true, configured: false, via: null, state: "no-key" });
}

/* The Portal's shared AI gateway (Training-Portal functions/api/ai-gateway.js): with no ANTHROPIC_API_KEY on this Worker but
   AI_GATEWAY_SECRET set (the same secret the Portal, the CMS and the other programs use), grading goes there, on the Portal's
   master key pool and shared budget (json requests get the grading model and the review reserve). PORTAL_URL overrides the Portal. */
const PORTAL = "https://cm-training-activity.pages.dev";
const gatewayOn = (env) => !!String(env.AI_GATEWAY_SECRET || "").trim();
async function viaGateway(env, prompt, clean) {
  let res, data = null;
  try {
    res = await fetch(String(env.PORTAL_URL || PORTAL).replace(/\/+$/, "") + "/api/ai-gateway", {
      method: "POST",
      headers: { "content-type": "application/json", "X-Gateway-Key": String(env.AI_GATEWAY_SECRET).trim() },
      body: JSON.stringify({ module: "standard", user: "ip-law-training", json: true, tier: "grading", maxTokens: 4000,
        messages: [{ role: "user", text: prompt + "\nReturn the JSON object only." }] }),
    });
    data = await res.json().catch(() => null);
  } catch (e) { return fail("busy", 503, true); }
  if (res.status === 401 || res.status === 501) return fail("not_configured", 503);
  if (res.status === 429 || res.status >= 500 || !data?.success) return fail("busy", 503, true);
  let parsed = null;
  try { parsed = JSON.parse(String(data.text || "").replace(/^```(?:json)?\s*|\s*```$/g, "")); } catch (e) {}
  const result = clean(parsed);
  return result ? json({ ok: true, result, model: data.model }) : fail("incomplete", 502, true);
}

async function grade(request, env) {
  const key = String(env.ANTHROPIC_API_KEY || "").trim();
  if (!key && !gatewayOn(env)) return fail("not_configured", 503);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("bad_request", 403);
  if (limited(request.headers.get("cf-connecting-ip") || "local")) return fail("busy", 429, true);

  let b;
  try { b = await request.json(); } catch (e) { return fail("bad_request", 400); }
  const day = COURSE.days.find((d) => d.day === +b?.day);
  const answer = typeof b?.answer === "string" ? b.answer.trim() : "";
  if (!day || !answer || answer.length > MAX_ANSWER) return fail("bad_request", 400);

  let prompt, schema, clean;
  if (b.kind === "note") {
    const a = day.practiceLab.activities.find((x) => x.id === b.id);
    if (!a) return fail("bad_request", 400);
    const ts = Number.isFinite(+b.taskScore) && b.taskScore !== null ? Math.max(0, Math.min(100, Math.round(+b.taskScore))) : null;
    prompt = G.notePrompt(day.practiceLab, a, answer, ts); schema = G.NOTE_SCHEMA; clean = G.cleanNote;
  } else if (b.kind === "takeaway") {
    const t = day.takeaways[+b.id];
    if (!t) return fail("bad_request", 400);
    prompt = G.takeawayPrompt(t, answer); schema = G.TAKEAWAY_SCHEMA; clean = G.cleanTakeaway;
  } else return fail("bad_request", 400);

  if (!key) return viaGateway(env, prompt, clean);
  let msg;
  try {
    msg = await clientFor(key).beta.messages.create({
      model: String(env.ANTHROPIC_MODEL || "").trim() || DEFAULT_MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema } },
      messages: [{ role: "user", content: prompt }],
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError || e instanceof Anthropic.APIConnectionError) return fail("busy", 503, true);
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) { await markKey(key, "refused"); return fail("not_configured", 503); }
    if (e instanceof Anthropic.APIError && e.status >= 500) return fail("busy", 503, true);
    return fail("incomplete", 502, true);
  }
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") return fail("incomplete", 502, true);
  const text = (msg.content || []).filter((c) => c.type === "text").map((c) => c.text).join("");
  let parsed = null;
  try { parsed = JSON.parse(text); } catch (e) {}
  const result = clean(parsed);
  return result ? json({ ok: true, result, model: msg.model }) : fail("incomplete", 502, true);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/grade") {
      if (request.method !== "POST") return fail("bad_request", 405);
      return grade(request, env);
    }
    if (url.pathname === "/api/grade/status") return gradeStatus(env);
    // every other /api/ route: sign-in (/api/auth/*), the Time In (/api/checkin) and the records (/api/storage/*)
    if (url.pathname.startsWith("/api/")) return handleLsh(request, env);
    return env.ASSETS.fetch(request);
  },
};
