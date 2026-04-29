import { describe, it, expect } from "vitest";
import { generateSlug } from "./slug";

describe("generateSlug", () => {
  it("returns a 16-character string", () => {
    expect(generateSlug()).toHaveLength(16);
  });

  it("uses only base62 characters (0-9, a-z, A-Z)", () => {
    for (let i = 0; i < 50; i++) {
      expect(generateSlug()).toMatch(/^[0-9a-zA-Z]{16}$/);
    }
  });

  it("returns a different value on repeated calls", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) seen.add(generateSlug());
    expect(seen.size).toBe(100);
  });
});
