import type { SendError, SendRequest, SendResponse } from "./types";

export type SendResult =
  | { kind: "response"; data: SendResponse }
  | { kind: "error"; data: SendError };

/** POST the request to our own proxy route, which forwards it to the webhook. */
export async function sendWebhook(req: SendRequest): Promise<SendResult> {
  try {
    const res = await fetch("/api/send", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(req),
    });
    const data = await res.json();
    if (res.ok) {
      return { kind: "response", data: data as SendResponse };
    }
    return { kind: "error", data: data as SendError };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Request failed.";
    return { kind: "error", data: { error: message, code: "network" } };
  }
}
