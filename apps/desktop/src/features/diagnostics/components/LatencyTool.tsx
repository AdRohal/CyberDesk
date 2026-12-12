import React, { useState } from "react";
import { GlassSection } from "@/shared/components/ui";
import { Timer } from "@/shared/icons";
import { diagnosticsApi } from "@/shared/api/diagnostics";
import { useRun } from "@/shared/hooks/useRun";
import { latencyEntry } from "@/shared/lib/report";
import { cn } from "@/shared/lib/utils";
import { AuthorisationNote, ErrorNote, Field, NativeSelect, ResultActions, RunButton, Stat, TextField } from "./parts";

export function LatencyTool(): React.ReactElement {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("443");
  const [count, setCount] = useState("5");
  const { run, result, error, loading } = useRun(diagnosticsApi.tcpLatency);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(host, Number(port), Number(count), 3000);
  };

  const slowest = result ? Math.max(...result.attempts.map((a) => a.ms ?? 0), 1) : 1;

  return (
    <GlassSection>
      <div className="flex items-center gap-2">
        <Timer className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold">Latency</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Measures how long it takes to open a TCP connection to a host: round-trip time, packet loss
        and jitter. It uses a normal connection, so it needs no administrator rights.
      </p>

      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_110px_110px_auto] sm:items-end">
        <Field label="Host or IP address">
          <TextField value={host} onChange={(e) => setHost(e.target.value)} placeholder="example.com" required />
        </Field>
        <Field label="Port">
          <TextField value={port} onChange={(e) => setPort(e.target.value)} inputMode="numeric" required />
        </Field>
        <Field label="Probes">
          <NativeSelect value={count} onChange={(e) => setCount(e.target.value)}>
            {[3, 5, 10].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <RunButton loading={loading}>{loading ? "Measuring" : "Run test"}</RunButton>
      </form>
      <AuthorisationNote />

      {error && <ErrorNote message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat label="Average" value={result.avg_ms === null ? "-" : `${result.avg_ms} ms`} />
            <Stat label="Fastest" value={result.min_ms === null ? "-" : `${result.min_ms} ms`} />
            <Stat label="Slowest" value={result.max_ms === null ? "-" : `${result.max_ms} ms`} />
            <Stat label="Jitter" value={result.jitter_ms === null ? "-" : `${result.jitter_ms} ms`} />
            <Stat
              label="Packet loss"
              value={`${result.loss_percent}%`}
              tone={result.loss_percent === 0 ? "good" : result.loss_percent < 50 ? "warn" : "bad"}
            />
          </div>

          <div>
            <div className="mb-2 text-xs text-muted-foreground">
              {result.host}:{result.port} ({result.address}) - {result.received} of {result.sent} answered
            </div>
            <ul className="space-y-1.5" aria-label="Individual probes">
              {result.attempts.map((a) => (
                <li key={a.seq} className="flex items-center gap-3 text-xs">
                  <span className="w-5 text-right text-muted-foreground">{a.seq}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-glass-subtle">
                    {a.ok && a.ms !== null && (
                      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max((a.ms / slowest) * 100, 3)}%` }} />
                    )}
                  </div>
                  <span className={cn("w-32 font-mono", !a.ok && "text-red-500")}>
                    {a.ok ? `${a.ms} ms` : a.error}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ResultActions
            entry={latencyEntry(result)}
            copyText={`${result.host}:${result.port} avg ${result.avg_ms} ms, loss ${result.loss_percent}%, jitter ${result.jitter_ms} ms`}
          />
        </div>
      )}
    </GlassSection>
  );
}
