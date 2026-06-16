import { describe, it, expect } from "vitest";
import { buildPayload, buildPayloadJson, coerceValue, nextId } from "./payload";
import type { FieldRow } from "./types";

function row(partial: Partial<FieldRow>): FieldRow {
  return {
    id: partial.id ?? nextId(),
    key: partial.key ?? "",
    value: partial.value ?? "",
    type: partial.type ?? "text",
    enabled: partial.enabled ?? true,
  };
}

describe("coerceValue", () => {
  it("keeps text as-is", () => {
    expect(coerceValue("hello", "text")).toBe("hello");
  });
  it("converts numbers", () => {
    expect(coerceValue("1000", "number")).toBe(1000);
    expect(coerceValue("3.5", "number")).toBe(3.5);
  });
  it("falls back to the raw string for non-numeric numbers", () => {
    expect(coerceValue("abc", "number")).toBe("abc");
  });
  it("converts booleans case-insensitively", () => {
    expect(coerceValue("true", "boolean")).toBe(true);
    expect(coerceValue("TRUE", "boolean")).toBe(true);
    expect(coerceValue("false", "boolean")).toBe(false);
    expect(coerceValue("anything", "boolean")).toBe(false);
  });
});

describe("buildPayload", () => {
  it("builds an object from enabled rows", () => {
    const out = buildPayload([
      row({ key: "first_name", value: "John" }),
      row({ key: "monetary_value", value: "1000", type: "number" }),
    ]);
    expect(out).toEqual({ first_name: "John", monetary_value: 1000 });
  });

  it("skips disabled rows", () => {
    const out = buildPayload([
      row({ key: "a", value: "1" }),
      row({ key: "b", value: "2", enabled: false }),
    ]);
    expect(out).toEqual({ a: "1" });
  });

  it("skips rows with a blank key", () => {
    const out = buildPayload([row({ key: "  ", value: "x" }), row({ key: "ok", value: "y" })]);
    expect(out).toEqual({ ok: "y" });
  });

  it("lets later rows overwrite earlier duplicate keys", () => {
    const out = buildPayload([row({ key: "k", value: "1" }), row({ key: "k", value: "2" })]);
    expect(out).toEqual({ k: "2" });
  });

  it("trims keys", () => {
    const out = buildPayload([row({ key: "  email ", value: "a@b.com" })]);
    expect(out).toEqual({ email: "a@b.com" });
  });
});

describe("buildPayloadJson", () => {
  it("pretty-prints the payload", () => {
    const json = buildPayloadJson([row({ key: "a", value: "1" })]);
    expect(json).toBe('{\n  "a": "1"\n}');
  });
});

describe("nextId", () => {
  it("produces unique ids with the given prefix", () => {
    const a = nextId("h");
    const b = nextId("h");
    expect(a).not.toBe(b);
    expect(a.startsWith("h_")).toBe(true);
  });
});
