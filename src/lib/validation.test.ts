import { describe, it, expect } from "vitest";
import { checkWebhookUrl, isValidJson } from "./validation";

describe("checkWebhookUrl", () => {
  it("rejects an empty URL", () => {
    const r = checkWebhookUrl("   ");
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/paste/i);
  });

  it("rejects a non-URL string", () => {
    const r = checkWebhookUrl("not a url");
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/valid URL/i);
  });

  it("rejects unsupported protocols", () => {
    const r = checkWebhookUrl("ftp://example.com/hook");
    expect(r.ok).toBe(false);
  });

  it("accepts a generic https URL without flagging it as GHL", () => {
    const r = checkWebhookUrl("https://example.com/my/endpoint");
    expect(r.ok).toBe(true);
    expect(r.isGhlWebhook).toBe(false);
    expect(r.warning).toBeUndefined();
  });

  it("recognizes a real GHL inbound webhook URL", () => {
    const r = checkWebhookUrl(
      "https://services.leadconnectorhq.com/hooks/abc123/webhook-trigger/def456",
    );
    expect(r.ok).toBe(true);
    expect(r.isGhlWebhook).toBe(true);
  });

  it("warns on http (insecure) but still allows it", () => {
    const r = checkWebhookUrl("http://example.com/hook");
    expect(r.ok).toBe(true);
    expect(r.warning).toMatch(/not secure/i);
  });

  it("warns when a GHL domain doesn't look like a webhook URL", () => {
    const r = checkWebhookUrl("https://app.gohighlevel.com/settings");
    expect(r.ok).toBe(true);
    expect(r.warning).toMatch(/Inbound Webhook/i);
    expect(r.isGhlWebhook).toBe(false);
  });

  it("trims surrounding whitespace", () => {
    const r = checkWebhookUrl("  https://example.com/hook  ");
    expect(r.ok).toBe(true);
    expect(r.url).toBe("https://example.com/hook");
  });
});

describe("isValidJson", () => {
  it("treats empty string as valid (no body)", () => {
    expect(isValidJson("")).toBe(true);
    expect(isValidJson("   ")).toBe(true);
  });
  it("accepts valid JSON", () => {
    expect(isValidJson('{"a":1}')).toBe(true);
  });
  it("rejects invalid JSON", () => {
    expect(isValidJson("{a:1}")).toBe(false);
  });
});
