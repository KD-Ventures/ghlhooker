import { NextResponse } from "next/server";
import { checkHostAllowed } from "@/lib/ssrf";
import type { SendError, SendResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TIMEOUT_MS = 15_000;
const MAX_BODY_BYTES = 1_000_000; // 1 MB cap on the response we read back
const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);

function err(error: string, code: SendError["code"], status = 400) {
  return NextResponse.json<SendError>({ error, code }, { status });
}

export async function POST(req: Request) {
  let payload: {
    url?: string;
    method?: string;
    body?: string;
    headers?: Record<string, string>;
  };

  try {
    payload = await req.json();
  } catch {
    return err("Request body must be valid JSON.", "bad_request");
  }

  const url = (payload.url ?? "").trim();
  const method = (payload.method ?? "POST").toUpperCase();
  const body = payload.body ?? "";
  const headers = payload.headers ?? {};

  if (!url) return err("A webhook URL is required.", "bad_request");
  if (!ALLOWED_METHODS.has(method)) return err(`Unsupported method: ${method}`, "bad_request");

  const hostCheck = checkHostAllowed(url);
  if (!hostCheck.allowed) {
    return err(hostCheck.reason ?? "This destination is not allowed.", "blocked_host", 403);
  }

  // Strip headers that fetch must control itself.
  const outHeaders = new Headers();
  for (const [k, v] of Object.entries(headers)) {
    const key = k.trim();
    if (!key) continue;
    if (["host", "content-length", "connection"].includes(key.toLowerCase())) continue;
    outHeaders.set(key, v);
  }

  const hasBody = method !== "GET" && body.trim().length > 0;
  if (hasBody && !outHeaders.has("content-type")) {
    outHeaders.set("content-type", "application/json");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const start = Date.now();

  try {
    const res = await fetch(url, {
      method,
      headers: outHeaders,
      body: hasBody ? body : undefined,
      signal: controller.signal,
      redirect: "manual",
    });

    const durationMs = Date.now() - start;
    const resHeaders: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      resHeaders[key] = value;
    });

    const reader = res.body?.getReader();
    let text = "";
    if (reader) {
      const decoder = new TextDecoder();
      let received = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        if (received > MAX_BODY_BYTES) {
          text += decoder.decode(value, { stream: true });
          text += "\n…(response truncated)";
          await reader.cancel();
          break;
        }
        text += decoder.decode(value, { stream: true });
      }
    }

    let json: unknown | null = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    const out: SendResponse = {
      ok: res.ok,
      status: res.status,
      statusText: res.statusText,
      durationMs,
      headers: resHeaders,
      body: text,
      json,
    };
    return NextResponse.json(out);
  } catch (e) {
    const isAbort = e instanceof Error && e.name === "AbortError";
    if (isAbort) {
      return err(`The webhook didn't respond within ${TIMEOUT_MS / 1000}s.`, "timeout", 504);
    }
    const message = e instanceof Error ? e.message : "Network request failed.";
    return err(`Could not reach the webhook: ${message}`, "network", 502);
  } finally {
    clearTimeout(timer);
  }
}
