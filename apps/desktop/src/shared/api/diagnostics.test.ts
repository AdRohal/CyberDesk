import { describe, expect, it } from "vitest";
import { errorMessage, parsePorts } from "./diagnostics";

describe("parsePorts", () => {
  it("accepts numbers, ranges and mixed separators, sorted and unique", () => {
    expect(parsePorts("443, 80;22 80 8000-8002")).toEqual([22, 80, 443, 8000, 8001, 8002]);
  });

  it("rejects things that are not ports", () => {
    for (const bad of ["", "   ", "0", "65536", "abc", "80-", "-80", "90-80", "1.5", "80,http"]) {
      expect(() => parsePorts(bad), bad).toThrow();
    }
  });

  it("limits how many ports one check may contain", () => {
    expect(() => parsePorts("1-33")).toThrow(/at most 32/);
    expect(parsePorts("1-32")).toHaveLength(32);
  });

  it("does not expand a huge range before refusing it", () => {
    const started = Date.now();
    expect(() => parsePorts("1-65535")).toThrow();
    expect(Date.now() - started).toBeLessThan(200);
  });
});

describe("errorMessage", () => {
  it("reads backend errors, Errors and plain strings", () => {
    expect(errorMessage({ type: "Validation", message: "Enter a host name" })).toBe("Enter a host name");
    expect(errorMessage(new Error("boom"))).toBe("boom");
    expect(errorMessage("plain")).toBe("plain");
    expect(errorMessage(undefined)).toBe("Something went wrong");
  });
});
