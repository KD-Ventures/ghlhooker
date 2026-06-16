export interface UrlCheck {
  ok: boolean;
  /** Normalized URL (trimmed). Only meaningful when ok is true. */
  url: string;
  /** Hard error — blocks sending. */
  error?: string;
  /** Soft warning — sending is still allowed. */
  warning?: string;
  /** True when the URL looks like a real GHL inbound webhook endpoint. */
  isGhlWebhook: boolean;
}

const GHL_HOSTS = [
  "leadconnectorhq.com",
  "gohighlevel.com",
  "msgsndr.com",
];

/**
 * Validate and classify a webhook destination URL. Designed to be forgiving:
 * any valid https URL is allowed (GHL users sometimes use custom domains or
 * third-party endpoints), but we surface helpful warnings and a positive signal
 * when the URL is recognizably a GHL Inbound Webhook trigger.
 */
export function checkWebhookUrl(raw: string): UrlCheck {
  const url = raw.trim();

  if (!url) {
    return { ok: false, url, error: "Paste your webhook URL to get started.", isGhlWebhook: false };
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return {
      ok: false,
      url,
      error: "That doesn't look like a valid URL. It should start with https://",
      isGhlWebhook: false,
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      url,
      error: "Webhook URLs must use http or https.",
      isGhlWebhook: false,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isGhlHost = GHL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  const looksLikeHook = /webhook|hooks?\//i.test(parsed.pathname) || /webhook|hook/i.test(parsed.pathname);
  const isGhlWebhook = isGhlHost && looksLikeHook;

  if (parsed.protocol === "http:") {
    return {
      ok: true,
      url,
      warning: "This URL is not secure (http). GHL webhooks normally use https.",
      isGhlWebhook,
    };
  }

  if (isGhlHost && !looksLikeHook) {
    return {
      ok: true,
      url,
      warning: "This is a GHL domain but doesn't look like an Inbound Webhook URL. Double-check you copied the trigger URL.",
      isGhlWebhook,
    };
  }

  return { ok: true, url, isGhlWebhook };
}

/** True when text parses as valid JSON. Empty string counts as valid (no body). */
export function isValidJson(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  try {
    JSON.parse(t);
    return true;
  } catch {
    return false;
  }
}
