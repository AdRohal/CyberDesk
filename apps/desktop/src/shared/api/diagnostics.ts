import { invoke } from "@/services/backend";
import type {
  DnsLookupResult,
  InterfaceDetails,
  LatencyResult,
  PortCheckResult,
  TlsReport,
} from "@/shared/types/diagnostics";

/**
 * Turns whatever a backend command rejects with into a sentence for the user.
 * The Rust side rejects with `{ type, message }`; browser-mode and unexpected failures are Errors.
 */
export function errorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "Something went wrong";
}

async function call<T>(command: string, args: Record<string, unknown>): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    throw new Error(errorMessage(error));
  }
}

export const diagnosticsApi = {
  tcpLatency: (host: string, port: number, count: number, timeoutMs: number) =>
    call<LatencyResult>("tcp_latency", { host, port, count, timeoutMs }),

  portCheck: (host: string, ports: number[], timeoutMs: number) =>
    call<PortCheckResult>("port_check", { host, ports, timeoutMs }),

  listInterfaces: () => call<InterfaceDetails[]>("list_interfaces", {}),

  dnsLookup: (query: string, recordTypes: string[], resolver: string) =>
    call<DnsLookupResult>("dns_lookup", { query, recordTypes, resolver }),

  inspectTls: (host: string, port: number) => call<TlsReport>("inspect_tls", { host, port }),
};

/**
 * Parses "80, 443, 8000-8003" into a sorted list of unique ports.
 * Throws a readable Error for anything that is not a valid port or range.
 */
export function parsePorts(input: string, max = 32): number[] {
  const ports = new Set<number>();
  for (const part of input.split(/[\s,;]+/).filter(Boolean)) {
    const range = /^(\d+)-(\d+)$/.exec(part);
    const [from, to] = range ? [Number(range[1]), Number(range[2])] : [Number(part), Number(part)];
    if (!/^\d+(-\d+)?$/.test(part) || from < 1 || to > 65535 || from > to) {
      throw new Error(`"${part}" is not a valid port or range (ports are 1-65535)`);
    }
    for (let p = from; p <= to; p++) {
      ports.add(p);
      if (ports.size > max) throw new Error(`Check at most ${max} ports at a time`);
    }
  }
  if (ports.size === 0) throw new Error("Enter at least one port");
  return [...ports].sort((a, b) => a - b);
}
