import "server-only";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import type { ApiCode } from "@/lib/schemas";

const status: Record<ApiCode, number> = {
  ok: 200,
  invalid: 400,
  rejected: 400,
  rate_limited: 429,
  storage_not_configured: 503,
  storage_failed: 502,
  incomplete: 400,
  checkout_not_configured: 503,
  checkout_failed: 502,
};
export const reply = (code: ApiCode, init?: { headers?: HeadersInit }) =>
  NextResponse.json({ ok: code === "ok", code }, { status: status[code], ...init });

/**
 * Basic fixed-window limiter held in memory. On serverless hosting each instance keeps
 * its own counters, so treat it as a first layer. See README for the Vercel Firewall rule.
 */
const hits = new Map<string, { count: number; resetAt: number }>();
export function isRateLimited(scope: string, ip: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  const id = `${scope}:${ip}`;
  const entry = hits.get(id);
  if (!entry || entry.resetAt < now) {
    hits.set(id, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

const clientIp = (request: Request) =>
  request.headers.get("x-real-ip") ??
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  "unknown";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** Origin check, rate limit, size limit, validation and spam trap, in that order. */
export async function readRequest<T extends { website?: string }>(
  request: Request,
  schema: ZodType<T>,
  options: { scope: string; limit: number; windowMs: number },
): Promise<{ data: T } | { response: NextResponse }> {
  if (!isSameOrigin(request)) return { response: reply("rejected") };
  if (isRateLimited(options.scope, clientIp(request), options.limit, options.windowMs)) {
    const retry = String(Math.ceil(options.windowMs / 1000));
    return { response: reply("rate_limited", { headers: { "Retry-After": retry } }) };
  }
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 4000) return { response: reply("invalid") };
    body = JSON.parse(text);
  } catch {
    return { response: reply("invalid") };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { response: reply("invalid") };
  if (parsed.data.website) return { response: reply("rejected") };
  return { data: parsed.data };
}
