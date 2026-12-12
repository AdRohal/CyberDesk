import React, { useState } from "react";
import { GlassSection } from "@/shared/components/ui";
import { Certificate, CheckCircle, AlertTriangle, AlertOctagon, Info } from "@/shared/icons";
import { diagnosticsApi } from "@/shared/api/diagnostics";
import { useRun } from "@/shared/hooks/useRun";
import { tlsEntry } from "@/shared/lib/report";
import { cn } from "@/shared/lib/utils";
import { ErrorNote, Field, Pill, ResultActions, RunButton, Stat, TextField } from "./parts";
import type { TlsFinding } from "@/shared/types/diagnostics";

const findingStyle: Record<TlsFinding["severity"], { icon: typeof Info; className: string }> = {
  critical: { icon: AlertOctagon, className: "border-red-500/30 bg-red-500/10 text-red-500" },
  warning: { icon: AlertTriangle, className: "border-amber-500/30 bg-amber-500/10 text-amber-500" },
  info: { icon: CheckCircle, className: "border-glass-border bg-glass-subtle text-muted-foreground" },
};

export function TlsTool(): React.ReactElement {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("443");
  const { run, result, error, loading } = useRun(diagnosticsApi.inspectTls);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(host, Number(port));
  };

  return (
    <GlassSection>
      <div className="flex items-center gap-2">
        <Certificate className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold">Certificate inspector</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Connects to a server, reads its TLS certificate and explains what is wrong with it: expiry,
        wrong host name, untrusted issuer, weak keys or signatures. Broken certificates are still
        shown. No request is sent after the handshake.
      </p>

      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
        <Field label="Host name">
          <TextField value={host} onChange={(e) => setHost(e.target.value)} placeholder="example.com" required />
        </Field>
        <Field label="Port">
          <TextField value={port} onChange={(e) => setPort(e.target.value)} inputMode="numeric" required />
        </Field>
        <RunButton loading={loading}>{loading ? "Inspecting" : "Inspect"}</RunButton>
      </form>

      {error && <ErrorNote message={error} />}

      {result && (
        <div className="space-y-5">
          <ul className="space-y-2" aria-label="Findings">
            {result.findings.map((f, i) => {
              const { icon: Icon, className } = findingStyle[f.severity];
              return (
                <li key={i} className={cn("flex items-start gap-2 rounded-lg border p-3 text-sm", className)}>
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{f.message}</span>
                </li>
              );
            })}
          </ul>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat
              label="Valid until"
              value={result.expired ? "Expired" : `${result.days_remaining} days`}
              tone={result.expired ? "bad" : result.days_remaining <= 30 ? "warn" : "good"}
            />
            <Stat label="Trusted" value={result.trusted ? "Yes" : "No"} tone={result.trusted ? "good" : "bad"} />
            <Stat label="Covers host" value={result.hostname_matches ? "Yes" : "No"} tone={result.hostname_matches ? "good" : "bad"} />
            <Stat label="Protocol" value={result.protocol} />
          </div>

          <dl className="grid grid-cols-[120px_1fr] gap-x-4 gap-y-2 text-sm">
            <Detail label="Subject" value={result.subject} />
            <Detail label="Issuer" value={result.issuer} />
            <Detail label="Valid from" value={result.not_before} />
            <Detail label="Valid until" value={result.not_after} />
            <Detail label="Names" value={result.san.join(", ")} mono />
            <Detail label="Public key" value={result.key_description} />
            <Detail label="Signature" value={result.signature_algorithm} />
            <Detail label="Cipher suite" value={result.cipher_suite} mono />
            <Detail label="Serial" value={result.serial} mono />
            <Detail label="SHA-256" value={result.sha256_fingerprint} mono />
            <Detail label="Handshake" value={`${result.handshake_ms} ms (${result.address})`} />
          </dl>

          <div>
            <h3 className="mb-2 text-sm font-medium">Certificate chain ({result.chain.length})</h3>
            <ol className="space-y-2">
              {result.chain.map((c, i) => (
                <li key={i} className="rounded-lg border border-glass-border bg-glass-subtle p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Pill tone="neutral">{i === 0 ? "Server" : i === result.chain.length - 1 ? "Top of chain" : "Intermediate"}</Pill>
                    <span className="break-all font-medium">{c.subject}</span>
                  </div>
                  <div className="mt-1 text-muted-foreground">Issued by {c.issuer}, until {c.not_after}</div>
                </li>
              ))}
            </ol>
          </div>

          <p className="text-xs text-muted-foreground">
            Trust is checked against the Mozilla root list that ships with CyberDesk, not the Windows
            certificate store. A company that inspects traffic with its own certificate will show as untrusted here.
          </p>

          <ResultActions
            entry={tlsEntry(result)}
            copyText={`${result.host}:${result.port} - ${result.subject}, issued by ${result.issuer}, valid until ${result.not_after}`}
          />
        </div>
      )}
    </GlassSection>
  );
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={mono ? "break-all font-mono text-xs" : "break-words"}>{value || "-"}</dd>
    </>
  );
}
