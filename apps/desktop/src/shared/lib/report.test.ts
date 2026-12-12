import { describe, expect, it } from "vitest";
import {
  formatBytes,
  portsEntry,
  reportFilename,
  reportToJson,
  reportToMarkdown,
  type ReportEntry,
} from "./report";
import type { PortCheckResult } from "@/shared/types/diagnostics";

const ports: PortCheckResult = {
  host: "example.com",
  address: "93.184.216.34",
  open_count: 1,
  timestamp: "2026-12-12T10:00:00Z",
  ports: [
    { port: 80, service: "HTTP", state: "closed", ms: 12 },
    { port: 443, service: "HTTPS", state: "open", ms: 20 },
  ],
};

const entry = (over: Partial<ReportEntry> = {}): ReportEntry => ({
  ...portsEntry(ports),
  id: "r1",
  at: "2026-12-12T10:00:00.000Z",
  ...over,
});

describe("report export", () => {
  it("builds a Markdown table for a port check", () => {
    const e = portsEntry(ports);
    expect(e.target).toBe("example.com");
    expect(e.markdown).toContain("| 443 | HTTPS | open |");
    expect(e.markdown).toContain("1 open of 2 checked");
  });

  it("escapes pipes and newlines so tables cannot break", () => {
    const e = portsEntry({ ...ports, ports: [{ port: 1, service: "a|b\nc", state: "open", ms: 1 }] });
    expect(e.markdown).toContain("a\\|b c");
  });

  it("writes a report with every entry, and says nothing was uploaded", () => {
    const md = reportToMarkdown([entry(), entry({ id: "r2", target: "other.test" })], new Date("2026-12-12T10:05:00Z"));
    expect(md).toMatch(/^# CyberDesk report/);
    expect(md).toContain("2 result(s)");
    expect(md).toContain("## Port check: other.test");
    expect(md).toContain("nothing was uploaded");
  });

  it("exports JSON with the raw data and without internal ids", () => {
    const parsed = JSON.parse(reportToJson([entry()], new Date("2026-12-12T10:05:00Z")));
    expect(parsed.generator).toBe("CyberDesk");
    expect(parsed.results).toHaveLength(1);
    expect(parsed.results[0].data.open_count).toBe(1);
    expect(parsed.results[0].id).toBeUndefined();
  });

  it("makes safe file names", () => {
    expect(reportFilename("md", new Date("2026-12-12T10:05:30Z"))).toBe("cyberdesk-report-2026-12-12-10-05.md");
  });
});

describe("formatBytes", () => {
  it("scales units and handles missing values", () => {
    expect(formatBytes(null)).toBe("-");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 ** 3)).toBe("5.0 GB");
  });
});
