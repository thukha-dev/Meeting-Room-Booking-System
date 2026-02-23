import { describe, expect, it } from "vitest";
import { hasOverlap, isValidBookingRange } from "../../src/shared/utils/overlap";

describe("hasOverlap", () => {
  it("returns true for identical ranges", () => {
    const start = new Date("2026-02-23T10:00:00Z");
    const end = new Date("2026-02-23T11:00:00Z");
    expect(hasOverlap(start, end, start, end)).toBe(true);
  });

  it("returns false for back-to-back ranges", () => {
    const aStart = new Date("2026-02-23T10:00:00Z");
    const aEnd = new Date("2026-02-23T11:00:00Z");
    const bStart = new Date("2026-02-23T11:00:00Z");
    const bEnd = new Date("2026-02-23T12:00:00Z");

    expect(hasOverlap(bStart, bEnd, aStart, aEnd)).toBe(false);
  });

  it("returns true for partial overlap", () => {
    const existingStart = new Date("2026-02-23T10:00:00Z");
    const existingEnd = new Date("2026-02-23T11:00:00Z");
    const newStart = new Date("2026-02-23T10:30:00Z");
    const newEnd = new Date("2026-02-23T11:30:00Z");

    expect(hasOverlap(newStart, newEnd, existingStart, existingEnd)).toBe(true);
  });

  it("returns true when one range fully contains the other", () => {
    const existingStart = new Date("2026-02-23T10:00:00Z");
    const existingEnd = new Date("2026-02-23T12:00:00Z");
    const newStart = new Date("2026-02-23T10:30:00Z");
    const newEnd = new Date("2026-02-23T11:00:00Z");

    expect(hasOverlap(newStart, newEnd, existingStart, existingEnd)).toBe(true);
  });
});

describe("isValidBookingRange", () => {
  it("returns false when start equals end", () => {
    const start = new Date("2026-02-23T10:00:00Z");
    const end = new Date("2026-02-23T10:00:00Z");

    expect(isValidBookingRange(start, end)).toBe(false);
  });

  it("returns false when start is after end", () => {
    const start = new Date("2026-02-23T11:00:00Z");
    const end = new Date("2026-02-23T10:00:00Z");

    expect(isValidBookingRange(start, end)).toBe(false);
  });

  it("returns true for valid ascending ranges", () => {
    const start = new Date("2026-02-23T10:00:00Z");
    const end = new Date("2026-02-23T11:00:00Z");

    expect(isValidBookingRange(start, end)).toBe(true);
  });
});
