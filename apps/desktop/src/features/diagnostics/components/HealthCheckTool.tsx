import React, { useCallback, useState } from "react";
import { GlassSection } from "@/shared/components/ui";
import { Activity, CheckCircle, AlertTriangle, AlertOctagon } from "@/shared/icons";
import { diagnosticsApi, errorMessage } from "@/shared/api/diagnostics";
import { getNetworkInfo } from "@/shared/api/network";
import { cn } from "@/shared/lib/utils";
import type { NewReportEntry } from "@/shared/lib/report";
import { ErrorNote, ResultActions, RunButton } from "./parts";

type Verdict = "pass" | "warn" | "fail";
interface Step {
  name: string;
  verdict: Verdict;
  detail: string;
}

/** Runs a handful of real checks and turns them into a plain-language verdict. */
async function runHealthCheck(): Promise<Step[]> {
  const steps: Step[] = [];
  const step = (name: string, verdict: Verdict, detail: string) => steps.push({ name, verdict, detail });

  const info = await getNetworkInfo();
  step(
    "Network connection",
    info.ipv4 ? "pass" : "fail",
    info.ipv4 ? `${info.active_interface ?? "Adapter"} has address ${info.ipv4}` : "No usable IPv4 address. Are you connected to a network?"
  );
  step(
    "Default gateway",
    info.default_gateway ? "pass" : "fail",
    info.default_gateway ? `Traffic leaves through ${info.default_gateway}` : "No default route: nothing can reach other networks"
  );
  step(
    "DNS servers",
    info.dns_servers.length ? "pass" : "warn",
    info.dns_servers.length ? info.dns_servers.join(", ") : "No DNS server is configured on the active adapter"
  );

  try {
    const lat = await diagnosticsApi.tcpLatency("1.1.1.1", 443, 3, 2500);
    const slow = lat.avg_ms !== null && lat.avg_ms > 150;
    step(
      "Internet reachability",
      lat.received === 0 ? "fail" : lat.loss_percent > 0 || slow ? "warn" : "pass",
      lat.received === 0
        ? "Could not open a connection to 1.1.1.1"
        : `Average ${lat.avg_ms} ms, ${lat.loss_percent}% loss, jitter ${lat.jitter_ms ?? 0} ms`
    );
  } catch (e) {
    step("Internet reachability", "fail", errorMessage(e));
  }

  try {
    const dns = await diagnosticsApi.dnsLookup("example.com", ["A"], "system");
    step(
      "Name resolution",
      dns.records.length ? "pass" : "fail",
      dns.records.length ? `example.com resolved in ${dns.elapsed_ms} ms` : "The system DNS could not resolve example.com"
    );
  } catch (e) {
    step("Name resolution", "fail", errorMessage(e));
  }

  try {
    const tls = await diagnosticsApi.inspectTls("example.com", 443);
    step(
      "Secure connections (TLS)",
      tls.trusted && tls.hostname_matches ? "pass" : "warn",
      tls.trusted && tls.hostname_matches
        ? `${tls.protocol}; certificate verified`
        : tls.trust_error ?? "The certificate could not be verified. Something may be intercepting HTTPS traffic."
    );
  } catch (e) {
    step("Secure connections (TLS)", "fail", errorMessage(e));
  }
  return steps;
}

const style: Record<Verdict, { icon: typeof CheckCircle; className: string; label: string }> = {
  pass: { icon: CheckCircle, className: "text-green-500", label: "OK" },
  warn: { icon: AlertTriangle, className: "text-amber-500", label: "Check" },
  fail: { icon: AlertOctagon, className: "text-red-500", label: "Problem" },
};

export function summarize(steps: Step[]): string {
  const fails = steps.filter((s) => s.verdict === "fail").length;
  const warns = steps.filter((s) => s.verdict === "warn").length;
  if (fails) return `${fails} problem(s) found`;
  if (warns) return `Working, with ${warns} thing(s) to look at`;
  return "Everything looks healthy";
}

function toEntry(steps: Step[]): NewReportEntry {
  return {
    kind: "health",
    title: "Connection health check",
    target: summarize(steps),
    data: steps,
    markdown: steps.map((s) => `- **${s.name}**: ${style[s.verdict].label} - ${s.detail}`).join("\n"),
  };
}

export function HealthCheckTool(): React.ReactElement {
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const run = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setSteps(await runHealthCheck());
    } catch (err) {
      setSteps(null);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <GlassSection>
      <div className="flex items-center gap-2">
        <Activity className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold">Connection health check</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Checks your adapter, gateway, DNS, internet path and HTTPS in one go. It connects to 1.1.1.1
        and example.com and nothing else.
      </p>
      <form onSubmit={run}>
        <RunButton loading={loading}>{loading ? "Checking" : steps ? "Run again" : "Run check"}</RunButton>
      </form>

      {error && <ErrorNote message={error} />}

      {steps && (
        <div className="space-y-4">
          <p className="font-medium">{summarize(steps)}</p>
          <ul className="divide-y divide-glass-border rounded-lg border border-glass-border">
            {steps.map((s) => {
              const { icon: Icon, className } = style[s.verdict];
              return (
                <li key={s.name} className="flex items-start gap-3 p-3">
                  <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", className)} />
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{s.name}</div>
                    <div className="break-words text-xs text-muted-foreground">{s.detail}</div>
                  </div>
                </li>
              );
            })}
          </ul>
          <ResultActions entry={toEntry(steps)} copyText={steps.map((s) => `${s.name}: ${s.verdict} - ${s.detail}`).join("\n")} />
        </div>
      )}
    </GlassSection>
  );
}
