import { describe, it, expect } from "vitest";
import {
  PRESET_GROUPS,
  PRESET_FIELD_BY_KEY,
  DEFAULT_FIELD_KEYS,
} from "./ghl-fields";

describe("GHL preset fields", () => {
  it("has unique keys across all groups", () => {
    const keys = PRESET_GROUPS.flatMap((g) => g.fields.map((f) => f.key));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("indexes every field by key", () => {
    const total = PRESET_GROUPS.reduce((n, g) => n + g.fields.length, 0);
    expect(Object.keys(PRESET_FIELD_BY_KEY).length).toBe(total);
    expect(PRESET_FIELD_BY_KEY["email"].sample).toContain("@");
  });

  it("default starter keys all resolve to real preset fields", () => {
    for (const key of DEFAULT_FIELD_KEYS) {
      expect(PRESET_FIELD_BY_KEY[key], `missing preset for ${key}`).toBeTruthy();
    }
  });

  it("every field has a non-empty label and sample", () => {
    for (const g of PRESET_GROUPS) {
      for (const f of g.fields) {
        expect(f.label.length).toBeGreaterThan(0);
        expect(f.sample.length).toBeGreaterThan(0);
      }
    }
  });
});
