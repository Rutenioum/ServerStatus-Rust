import { describe, expect, it } from "vitest";
import { formatBytes, formatClock, formatDate, formatNominalCapacity, formatTrafficPair } from "./format";

const onlineHost = { online4: true, online6: false, si: false };

describe("formatBytes", () => {
  it("uses binary units by default", () => {
    expect(formatBytes(1024, 1, false)).toBe("1.0K");
    expect(formatBytes(1024 * 1024, 1, false)).toBe("1.0M");
  });

  it("uses SI units when requested", () => {
    expect(formatBytes(1000, 1, true)).toBe("1.0K");
    expect(formatBytes(1_000_000, 1, true)).toBe("1.0M");
  });
});

describe("formatClock", () => {
  it("formats browser-local time as HH:mm:ss", () => {
    expect(formatClock(new Date(2026, 7, 20, 9, 8, 7))).toBe("09:08:07");
  });
});

describe("formatDate", () => {
  it("formats browser-local date as YYYY/MM/DD", () => {
    expect(formatDate(new Date(2026, 7, 20, 9, 8, 7))).toBe("2026/08/20");
  });
});

describe("formatNominalCapacity", () => {
  it("rounds near-whole GiB capacities up to their nominal size", () => {
    expect(formatNominalCapacity(1.92 * 1024 ** 3, false)).toBe("2G");
    expect(formatNominalCapacity(29.17 * 1024 ** 3, false)).toBe("30G");
    expect(formatNominalCapacity(895 * 1024 ** 2, false)).toBe("1G");
  });

  it("keeps genuinely sub-gigabyte capacities in megabytes", () => {
    expect(formatNominalCapacity(512 * 1024 ** 2, false)).toBe("512M");
  });
});

describe("formatTrafficPair", () => {
  it("keeps download and upload separate and clamps negative values", () => {
    expect(formatTrafficPair(onlineHost, -1, 2048)).toEqual(["0.0B", "2.0K"]);
  });

  it("returns no values for an offline host", () => {
    expect(formatTrafficPair({ ...onlineHost, online4: false }, 100, 200)).toBeNull();
  });
});
