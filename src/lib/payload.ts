import type { FieldRow, FieldType } from "./types";

/** Coerce a raw string value into the JSON value implied by its field type. */
export function coerceValue(value: string, type: FieldType): string | number | boolean {
  if (type === "number") {
    const n = Number(value);
    return Number.isFinite(n) ? n : value;
  }
  if (type === "boolean") {
    return value.trim().toLowerCase() === "true";
  }
  return value;
}

/**
 * Build a payload object from the field editor rows. Disabled rows and rows with
 * a blank key are skipped. Later rows win on duplicate keys.
 */
export function buildPayload(rows: FieldRow[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const row of rows) {
    if (!row.enabled) continue;
    const key = row.key.trim();
    if (!key) continue;
    out[key] = coerceValue(row.value, row.type);
  }
  return out;
}

/** Pretty-printed JSON string for the payload preview / raw editor. */
export function buildPayloadJson(rows: FieldRow[]): string {
  return JSON.stringify(buildPayload(rows), null, 2);
}

let idCounter = 0;
/** Stable-enough id generator that does not depend on Math.random/Date. */
export function nextId(prefix = "row"): string {
  idCounter += 1;
  return `${prefix}_${idCounter}`;
}
