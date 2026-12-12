import type {
  DnsLookupResult,
  InterfaceDetails,
  LatencyResult,
  PortCheckResult,
  TlsReport,
} from "@/shared/types/diagnostics";
import type { NetworkInfo } from "@/shared/types";

/**
 * Report building and export.
 *
 * A report is a list of tool results gathered during the current session. It lives in memory
 * only and leaves the app when the user exports it: nothing is stored or uploaded.
 */

export type ReportKind = "network" | "health" | "latency" | "ports" | "dns" | "tls" | "adapters";

export interface ReportEntry {
  id: string;
  kind: ReportKind;
  title: string;
  target: string;
  at: string;
  markdown: string;
  data: unknown;
}

export type NewReportEntry = Omit<ReportEntry, "id" | "at">;

const ms = (v: number | null) => (v === null ? "-" : `${v} ms`);
const table = (head: string[], rows: string[][]) =>
  [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n");
const cell = (v: string) => v.replace(/\|/g, "\\|").replace(/\n/g, " ");

export function latencyEntry(r: LatencyResult): NewReportEntry {
  return {
    kind: "latency",
    title: "TCP latency",
    target: `${r.host}:${r.port}`,
    data: r,
    markdown: [
      `Target: ${r.host}:${r.port} (${r.address})`,
      `Sent ${r.sent}, received ${r.received}, loss ${r.loss_percent}%`,
      `Min ${ms(r.min_ms)} / Avg ${ms(r.avg_ms)} / Max ${ms(r.max_ms)} / Jitter ${ms(r.jitter_ms)}`,
    ].join("\n\n"),
  };
}

export function portsEntry(r: PortCheckResult): NewReportEntry {
  return {
    kind: "ports",
    title: "Port check",
    target: r.host,
    data: r,
    markdown: [
      `Host: ${r.host} (${r.address}), ${r.open_count} open of ${r.ports.length} checked`,
      table(["Port", "Service", "State"], r.ports.map((p) => [String(p.port), p.service ?? "-", p.state])),
    ].join("\n\n"),
  };
}

export function dnsEntry(r: DnsLookupResult): NewReportEntry {
  return {
    kind: "dns",
    title: "DNS lookup",
    target: r.query,
    data: r,
    markdown: [
      `Query: ${r.query} via ${r.resolver} (${r.elapsed_ms} ms)`,
      r.records.length
        ? table(["Type", "Name", "TTL", "Value"], r.records.map((x) => [x.record_type, x.name, String(x.ttl), x.value]))
        : "No records found.",
      ...r.errors.map((e) => `${e.record_type} failed: ${e.message}`),
    ].join("\n\n"),
  };
}

export function tlsEntry(r: TlsReport): NewReportEntry {
  return {
    kind: "tls",
    title: "TLS certificate",
    target: `${r.host}:${r.port}`,
    data: r,
    markdown: [
      `Host: ${r.host}:${r.port} (${r.address}), ${r.protocol}, ${r.cipher_suite}`,
      table(
        ["Field", "Value"],
        [
          ["Subject", r.subject],
          ["Issuer", r.issuer],
          ["Valid", `${r.not_before} to ${r.not_after} (${r.expired ? "expired" : `${r.days_remaining} days left`})`],
          ["Trusted", r.trusted ? "yes" : `no - ${r.trust_error ?? "unknown"}`],
          ["Covers host", r.hostname_matches ? "yes" : "no"],
          ["Key", r.key_description],
          ["Signature", r.signature_algorithm],
          ["SHA-256", r.sha256_fingerprint],
          ["Names", r.san.join(", ") || "-"],
        ]
      ),
      "Findings:\n" + r.findings.map((f) => `- [${f.severity}] ${f.message}`).join("\n"),
    ].join("\n\n"),
  };
}

export function adaptersEntry(list: InterfaceDetails[]): NewReportEntry {
  return {
    kind: "adapters",
    title: "Network adapters",
    target: `${list.length} adapters`,
    data: list,
    markdown: table(
      ["Adapter", "State", "IPv4", "IPv6", "MAC", "Gateway"],
      list.map((i) => [
        i.friendly_name ?? i.name,
        i.is_up ? "up" : "down",
        i.ipv4.join(", ") || "-",
        i.ipv6.join(", ") || "-",
        i.mac ?? "-",
        i.gateway ?? "-",
      ])
    ),
  };
}

export function networkEntry(n: NetworkInfo): NewReportEntry {
  return {
    kind: "network",
    title: "Network overview",
    target: n.hostname,
    data: n,
    markdown: table(
      ["Field", "Value"],
      [
        ["Hostname", n.hostname],
        ["Active interface", n.active_interface ?? "-"],
        ["IPv4", n.ipv4 ?? "-"],
        ["IPv6", n.ipv6 ?? "-"],
        ["Gateway", n.default_gateway ?? "-"],
        ["DNS servers", n.dns_servers.join(", ") || "-"],
        ["Internet reachable", n.is_internet_connected ? "yes" : "no"],
      ]
    ),
  };
}

export function reportToMarkdown(entries: ReportEntry[], generatedAt = new Date()): string {
  const header = `# CyberDesk report\n\nGenerated ${generatedAt.toLocaleString()} - ${entries.length} result(s). Created locally, nothing was uploaded.`;
  const body = entries.map((e) => `## ${e.title}: ${e.target}\n\n_${new Date(e.at).toLocaleString()}_\n\n${e.markdown}`);
  return [header, ...body].join("\n\n");
}

export function reportToJson(entries: ReportEntry[], generatedAt = new Date()): string {
  return JSON.stringify(
    {
      generator: "CyberDesk",
      generated_at: generatedAt.toISOString(),
      results: entries.map(({ kind, title, target, at, data }) => ({ kind, title, target, at, data })),
    },
    null,
    2
  );
}

/** Saves text as a file through the browser/webview download mechanism. */
export function downloadText(filename: string, text: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function reportFilename(extension: "md" | "json", now = new Date()): string {
  const stamp = now.toISOString().slice(0, 16).replace(/[:T]/g, "-");
  return `cyberdesk-report-${stamp}.${extension}`;
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return "-";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
