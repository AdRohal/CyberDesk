import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { GlassHeader, GlassSection, Button, GlassEmptyState } from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { Download, FileText, Trash, X, Copy } from "@/shared/icons";
import { useReportStore } from "@/stores/reportStore";
import { useNotification } from "@/shared/hooks/useNotification";
import { downloadText, reportFilename, reportToJson, reportToMarkdown } from "@/shared/lib/report";
import { Pill } from "@/features/diagnostics/components/parts";

export function ReportsPage(): React.ReactElement {
  const { entries, remove, clear } = useReportStore();
  const notify = useNotification();
  const empty = entries.length === 0;

  const exportAs = (kind: "md" | "json") => {
    const text = kind === "md" ? reportToMarkdown(entries) : reportToJson(entries);
    downloadText(reportFilename(kind), text, kind === "md" ? "text/markdown" : "application/json");
    notify.success("Report exported", { message: "The file was created on this computer. Nothing was uploaded." });
  };

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(reportToMarkdown(entries));
      notify.success("Report copied as Markdown");
    } catch {
      notify.error("Could not copy the report");
    }
  };

  return (
    <motion.div className="space-y-6 pb-12" initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Reports"
          subtitle="Collect results from the tools, then export them. The report is kept in memory only and disappears when you close CyberDesk."
          action={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={empty} onClick={() => exportAs("md")}>
                <Download className="h-4 w-4" />
                Markdown
              </Button>
              <Button size="sm" variant="glass" disabled={empty} onClick={() => exportAs("json")}>
                <Download className="h-4 w-4" />
                JSON
              </Button>
              <Button size="sm" variant="ghost" disabled={empty} onClick={copyMarkdown}>
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button size="sm" variant="ghost" disabled={empty} onClick={clear}>
                <Trash className="h-4 w-4" />
                Clear
              </Button>
            </div>
          }
        />
      </motion.div>

      {empty ? (
        <motion.div variants={staggerItem}>
          <GlassSection>
            <GlassEmptyState
              icon={<FileText className="h-8 w-8" />}
              title="Nothing in the report yet"
              description='Run a check in Network, DNS or SSL/TLS and press "Add to report" under the result.'
              action={
                <Button asChild variant="glass">
                  <Link to="/network">Open Network</Link>
                </Button>
              }
            />
          </GlassSection>
        </motion.div>
      ) : (
        <motion.ol variants={staggerItem} className="max-w-4xl space-y-4">
          {entries.map((e) => (
            <li key={e.id}>
              <GlassSection>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Pill tone="neutral">{e.title}</Pill>
                      <h2 className="truncate font-medium">{e.target}</h2>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(e.at).toLocaleString()}</p>
                  </div>
                  <Button size="icon" variant="ghost" aria-label={`Remove ${e.title} for ${e.target}`} onClick={() => remove(e.id)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-glass-border bg-glass-subtle p-3 font-mono text-xs">
                  {e.markdown}
                </pre>
              </GlassSection>
            </li>
          ))}
        </motion.ol>
      )}
    </motion.div>
  );
}
