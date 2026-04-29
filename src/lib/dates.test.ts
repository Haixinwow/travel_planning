import { describe, it, expect } from "vitest";
import { enumerateDays, isWithinRange, daysBetween } from "./dates";

describe("enumerateDays", () => {
  it("returns inclusive list of ISO dates from start to end", () => {
    expect(enumerateDays("2026-04-30", "2026-05-03")).toEqual([
      "2026-04-30",
      "2026-05-01",
      "2026-05-02",
      "2026-05-03",
    ]);
  });

  it("returns single-element array when start === end", () => {
    expect(enumerateDays("2026-04-30", "2026-04-30")).toEqual(["2026-04-30"]);
  });

  it("returns empty array when end < start", () => {
    expect(enumerateDays("2026-05-03", "2026-04-30")).toEqual([]);
  });
});

describe("isWithinRange", () => {
  it("is true at boundaries", () => {
    expect(isWithinRange("2026-04-30", "2026-04-30", "2026-05-03")).toBe(true);
    expect(isWithinRange("2026-05-03", "2026-04-30", "2026-05-03")).toBe(true);
  });

  it("is false outside the range", () => {
    expect(isWithinRange("2026-04-29", "2026-04-30", "2026-05-03")).toBe(false);
    expect(isWithinRange("2026-05-04", "2026-04-30", "2026-05-03")).toBe(false);
  });
});

describe("daysBetween", () => {
  it("returns inclusive day count", () => {
    expect(daysBetween("2026-04-30", "2026-05-03")).toBe(4);
    expect(daysBetween("2026-04-30", "2026-04-30")).toBe(1);
  });
});
