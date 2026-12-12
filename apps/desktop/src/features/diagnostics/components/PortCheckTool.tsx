import React, { useState } from "react";
import { GlassSection } from "@/shared/components/ui";
import { Plugs } from "@/shared/icons";
import { diagnosticsApi, errorMessage, parsePorts } from "@/shared/api/diagnostics";
import { useRun } from "@/shared/hooks/useRun";
import { portsEntry } from "@/shared/lib/report";
import { AuthorisationNote, ErrorNote, Field, Pill, ResultActions, RunButton, TextField } from "./parts";

const PRESETS: { label: string; ports: string }[] = [
  { label: "Web", ports: "80, 443, 8080, 8443" },
  { label: "Remote access", ports: "22, 3389, 5900" },
  { label: "Mail", ports: "25, 465, 587, 993, 995" },
  { label: "Databases", ports: "1433, 3306, 5432, 6379, 27017" },
];

export function PortCheckTool(): React.ReactElement {
  const [host, setHost] = useState("");
  const [ports, setPorts] = useState("80, 443");
  const [inputError, setInputError] = useState<string | null>(null);
  const { run, result, error, loading } = useRun(diagnosticsApi.portCheck);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const list = parsePorts(ports);
      setInputError(null);
      void run(host, list, 3000);
    } catch (err) {
      setInputError(errorMessage(err));
    }
  };

  return (
    <GlassSection>
      <div className="flex items-center gap-2">
        <Plugs className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold">Port check</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Finds out which TCP ports on a host accept connections. Open means a service answered,
        closed means the host refused, filtered means nothing answered (often a firewall).
      </p>

      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Host or IP address">
            <TextField value={host} onChange={(e) => setHost(e.target.value)} placeholder="192.168.1.1" required />
          </Field>
          <Field label="Ports" hint="Numbers and ranges, e.g. 22, 80, 8000-8003 (up to 32)">
            <TextField value={ports} onChange={(e) => setPorts(e.target.value)} required />
          </Field>
          <RunButton loading={loading}>{loading ? "Checking" : "Check ports"}</RunButton>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPorts(p.ports)}
              className="rounded-full border border-glass-border bg-glass-subtle px-3 py-1 text-xs text-muted-foreground transition hover:text-foreground"
            >
              {p.label}
            </button>
          ))}
        </div>
      </form>
      <AuthorisationNote />

      {(inputError || error) && <ErrorNote message={inputError ?? error ?? ""} />}

      {result && (
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {result.host} ({result.address}): <span className="font-semibold text-foreground">{result.open_count} open</span> of{" "}
            {result.ports.length} checked
          </div>
          <div className="overflow-x-auto rounded-lg border border-glass-border">
            <table className="w-full text-sm">
              <thead className="bg-glass-subtle text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Port</th>
                  <th className="px-3 py-2 font-medium">Service</th>
                  <th className="px-3 py-2 font-medium">State</th>
                  <th className="px-3 py-2 text-right font-medium">Response</th>
                </tr>
              </thead>
              <tbody>
                {result.ports.map((p) => (
                  <tr key={p.port} className="border-t border-glass-border">
                    <td className="px-3 py-2 font-mono">{p.port}</td>
                    <td className="px-3 py-2 text-muted-foreground">{p.service ?? "-"}</td>
                    <td className="px-3 py-2">
                      <Pill tone={p.state === "open" ? "good" : p.state === "closed" ? "neutral" : "warn"}>{p.state}</Pill>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-muted-foreground">{p.ms === null ? "-" : `${p.ms} ms`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ResultActions
            entry={portsEntry(result)}
            copyText={`${result.host}: open ports ${result.ports.filter((p) => p.state === "open").map((p) => p.port).join(", ") || "none"}`}
          />
        </div>
      )}
    </GlassSection>
  );
}
