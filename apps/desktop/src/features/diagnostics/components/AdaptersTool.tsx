import React, { useCallback, useEffect } from "react";
import { GlassSection, Button } from "@/shared/components/ui";
import { Network, RotateCw } from "@/shared/icons";
import { diagnosticsApi } from "@/shared/api/diagnostics";
import { useRun } from "@/shared/hooks/useRun";
import { adaptersEntry, formatBytes } from "@/shared/lib/report";
import { ErrorNote, Pill, ResultActions } from "./parts";

export function AdaptersTool(): React.ReactElement {
  const { run, result, error, loading } = useRun(diagnosticsApi.listInterfaces);
  const load = useCallback(() => void run(), [run]);
  useEffect(load, [load]);

  const rows = (result ?? []).filter((i) => !i.is_loopback || result?.length === 1);

  return (
    <GlassSection>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Network className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold">Adapters</h2>
        </div>
        <Button type="button" size="sm" variant="glass" onClick={load} disabled={loading}>
          <RotateCw className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
          Refresh
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Every network adapter on this computer with its addresses, state and traffic counters.
      </p>

      {error && <ErrorNote message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-2">
            {rows.map((i) => (
              <article key={i.name} className="space-y-3 rounded-lg border border-glass-border bg-glass-subtle p-4">
                <header className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-medium">{i.friendly_name ?? i.name}</h3>
                    {i.description && <p className="truncate text-xs text-muted-foreground">{i.description}</p>}
                  </div>
                  <div className="flex gap-1.5">
                    {i.is_default && <Pill tone="good">Default route</Pill>}
                    <Pill tone={i.is_up ? "good" : "neutral"}>{i.is_up ? "Up" : "Down"}</Pill>
                  </div>
                </header>
                <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-1.5 text-xs">
                  <Row label="Type" value={i.kind} />
                  <Row label="MAC" value={i.mac} mono />
                  <Row label="IPv4" value={i.ipv4.join(", ")} mono />
                  <Row label="IPv6" value={i.ipv6.filter((a) => !a.toLowerCase().startsWith("fe80")).join(", ")} mono />
                  <Row label="Gateway" value={i.gateway} mono />
                  <Row label="DNS" value={i.dns_servers.join(", ")} mono />
                  <Row label="Speed" value={i.link_speed_mbps ? `${i.link_speed_mbps} Mbit/s` : null} />
                  <Row label="MTU" value={i.mtu?.toString() ?? null} />
                  <Row label="Received" value={i.rx_bytes === null ? null : formatBytes(i.rx_bytes)} />
                  <Row label="Sent" value={i.tx_bytes === null ? null : formatBytes(i.tx_bytes)} />
                </dl>
              </article>
            ))}
          </div>
          <ResultActions entry={adaptersEntry(result)} copyText={`${result.length} adapters`} />
        </div>
      )}
    </GlassSection>
  );
}

function Row({ label, value, mono }: { label: string; value: string | null | undefined; mono?: boolean }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={mono ? "break-all font-mono" : "break-words"}>{value || "-"}</dd>
    </>
  );
}
