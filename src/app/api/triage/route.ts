import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cleanStrings, clientIp } from "@/lib/guard";
import { MAX_BATCH, MONTHLY_TABS, currentAllowance, issueToken, triageTitles } from "@/lib/triage";

export const runtime = "nodejs";
export const maxDuration = 60;

// Called by the 8020 extension, so the origin is chrome-extension://<id>
// (any install, including unpacked ones), plus the site itself for testing.
const ALLOWED_ORIGIN = /^(chrome-extension:\/\/[a-p]{32}|https:\/\/(www\.)?8020\.best|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;

function cors(origin: string | null): Record<string, string> {
  if (!origin || !ALLOWED_ORIGIN.test(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

// Spend ceilings on top of the per-install allowance. In memory, so per
// server instance: a backstop against one abuser, not the main control. The
// main control is the monthly limit set on the OpenRouter key itself.
const HOUR = 60 * 60 * 1000;
const PER_IP_TABS_PER_HOUR = 600;
const GLOBAL_TABS_PER_HOUR = 6000;
const used = new Map<string, { start: number; tabs: number }>();
function spend(key: string, tabs: number, limit: number, now: number): boolean {
  const w = used.get(key);
  if (!w || now - w.start >= HOUR) {
    if (used.size > 5000) for (const [k, v] of used) if (now - v.start >= HOUR) used.delete(k);
    used.set(key, { start: now, tabs });
    return tabs <= limit;
  }
  if (w.tabs + tabs > limit) return false;
  w.tabs += tabs;
  return true;
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204, headers: cors(request.headers.get("origin")) });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const headers = cors(origin);
  const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers });

  if (origin && !ALLOWED_ORIGIN.test(origin)) return reply({ error: "Requests from other sites are not allowed." }, 403);

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return reply({ error: "8020 AI triage is not switched on yet. Your tabs were not changed." }, 503);
  // The allowance signing key is derived from the API key, so there is no
  // second secret to configure or leak.
  const secret = createHash("sha256").update(`8020-allowance:${apiKey}`).digest("hex");

  let body: { installId?: unknown; titles?: unknown; goals?: unknown; buckets?: unknown; allowance?: unknown };
  try {
    body = await request.json();
  } catch {
    return reply({ error: "Bad request." }, 400);
  }

  const installId = typeof body.installId === "string" && /^[a-zA-Z0-9-]{8,64}$/.test(body.installId) ? body.installId : null;
  if (!installId) return reply({ error: "Bad request." }, 400);
  const titles = cleanStrings(body.titles, MAX_BATCH, 300);
  if (titles === null) return reply({ error: `Send at most ${MAX_BATCH} tabs per request.` }, 413);
  const goals = typeof body.goals === "string" ? body.goals.slice(0, 2000) : "";
  const buckets = (cleanStrings(body.buckets, 200, 60) || []).slice(0, 40);

  const allowance = currentAllowance(body.allowance, installId, secret);
  const remaining = MONTHLY_TABS - allowance.used;
  // A status check (no titles) reports the allowance without spending it.
  if (titles.length === 0) {
    return reply({ tasks: [], remaining, limit: MONTHLY_TABS, allowance: issueToken(allowance, secret) });
  }
  if (titles.length > remaining) {
    return reply({
      error: remaining > 0
        ? `You have ${remaining} free AI tab grades left this month, and this batch has ${titles.length}. Your tabs were not changed.`
        : `You have used all ${MONTHLY_TABS} free AI tab grades for this month. It resets on the 1st. Your tabs were not changed.`,
      remaining, limit: MONTHLY_TABS,
    }, 429);
  }

  const now = Date.now();
  if (!spend("global", titles.length, GLOBAL_TABS_PER_HOUR, now) || !spend(`ip:${clientIp(request.headers)}`, titles.length, PER_IP_TABS_PER_HOUR, now)) {
    return reply({ error: "8020 AI triage is busy right now. Try again in a little while. Your tabs were not changed." }, 429);
  }

  const tasks = await triageTitles(titles, goals, buckets, apiKey);
  const graded = tasks.filter((t) => t.tier !== null).length;
  if (graded === 0) return reply({ error: "The AI service did not answer. Your tabs were not changed, and nothing was counted." }, 502);

  // Only tabs that actually got a grade count against the allowance.
  const next = { ...allowance, used: allowance.used + graded };
  console.log(`[triage] graded ${graded}/${titles.length}`);
  return reply({ tasks, remaining: MONTHLY_TABS - next.used, limit: MONTHLY_TABS, allowance: issueToken(next, secret), model: "Jev" });
}
