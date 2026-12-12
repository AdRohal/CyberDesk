import React, { useState } from "react";
import { GlassSection } from "@/shared/components/ui";
import { Globe } from "@/shared/icons";
import { diagnosticsApi } from "@/shared/api/diagnostics";
import { useRun } from "@/shared/hooks/useRun";
import { dnsEntry } from "@/shared/lib/report";
import { cn } from "@/shared/lib/utils";
import { ErrorNote, Field, NativeSelect, ResultActions, RunButton, TextField } from "./parts";

const ALL_TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA", "CAA"] as const;
const DEFAULT_TYPES = ["A", "AAAA", "MX", "NS", "TXT"];

const RESOLVERS = [
  { id: "system", label: "System default" },
  { id: "cloudflare", label: "Cloudflare 1.1.1.1" },
  { id: "google", label: "Google 8.8.8.8" },
  { id: "quad9", label: "Quad9 9.9.9.9" },
];

const isIp = (v: string) => /^[0-9.]+$/.test(v) || v.includes(":");

export function DnsTool(): React.ReactElement {
  const [query, setQuery] = useState("");
  const [types, setTypes] = useState<string[]>(DEFAULT_TYPES);
  const [resolver, setResolver] = useState("system");
  const { run, result, error, loading } = useRun(diagnosticsApi.dnsLookup);

  const reverse = isIp(query.trim());

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(query, reverse ? ["PTR"] : types, resolver);
  };

  const toggle = (t: string) => setTypes((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  return (
    <GlassSection>
      <div className="flex items-center gap-2">
        <Globe className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold">DNS lookup</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Looks up DNS records for a domain, or the name behind an IP address (reverse lookup). Compare
        resolvers to spot stale, filtered or tampered answers.
      </p>

      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-[1fr_260px_auto] sm:items-end">
          <Field label="Domain or IP address">
            <TextField value={query} onChange={(e) => setQuery(e.target.value)} placeholder="example.com" required />
          </Field>
          <Field label="Resolver">
            <NativeSelect value={resolver} onChange={(e) => setResolver(e.target.value)}>
              {RESOLVERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <RunButton loading={loading} disabled={!reverse && types.length === 0}>
            {loading ? "Looking up" : "Look up"}
          </RunButton>
        </div>

        {reverse ? (
          <p className="text-xs text-muted-foreground">An IP address was entered, so a reverse (PTR) lookup will be done.</p>
        ) : (
          <div role="group" aria-label="Record types" className="flex flex-wrap gap-2">
            {ALL_TYPES.map((t) => {
              const on = types.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(t)}
                  className={cn(
                    "rounded-md border px-3 py-1 font-mono text-xs transition",
                    on ? "border-accent bg-accent/15 text-foreground" : "border-glass-border bg-glass-subtle text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t}
                </button>
              );
            })}
          </div>
        )}
      </form>

      {error && <ErrorNote message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {result.query} via {result.resolver}: <span className="font-semibold text-foreground">{result.records.length} record(s)</span> in{" "}
            {result.elapsed_ms} ms
          </div>

          {result.records.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-glass-border">
              <table className="w-full text-sm">
                <thead className="bg-glass-subtle text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Type</th>
                    <th className="px-3 py-2 font-medium">Value</th>
                    <th className="px-3 py-2 text-right font-medium">TTL</th>
                  </tr>
                </thead>
                <tbody>
                  {result.records.map((r, i) => (
                    <tr key={`${r.record_type}-${i}`} className="border-t border-glass-border align-top">
                      <td className="px-3 py-2 font-mono text-accent">{r.record_type}</td>
                      <td className="break-all px-3 py-2 font-mono">{r.value}</td>
                      <td className="px-3 py-2 text-right font-mono text-muted-foreground">{r.ttl}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-lg border border-glass-border bg-glass-subtle p-4 text-sm text-muted-foreground">
              No records of the selected types exist for this name.
            </p>
          )}

          {result.errors.map((e) => (
            <ErrorNote key={e.record_type} message={`${e.record_type}: ${e.message}`} />
          ))}

          <ResultActions
            entry={dnsEntry(result)}
            copyText={result.records.map((r) => `${r.record_type} ${r.value}`).join("\n") || "No records"}
          />
        </div>
      )}
    </GlassSection>
  );
}
