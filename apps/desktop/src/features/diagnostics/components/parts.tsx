import React from "react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/components/ui";
import { Copy, Check, AlertCircle, Loader2 } from "@/shared/icons";
import { Plus } from "@/shared/icons";
import { useNotification } from "@/shared/hooks/useNotification";
import { useReportStore } from "@/stores/reportStore";
import type { NewReportEntry } from "@/shared/lib/report";

/** Small building blocks shared by the diagnostics tools. */

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
    </label>
  );
}

export const controlClass =
  "h-9 w-full rounded-md border border-glass-border bg-glass px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

export function NativeSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(controlClass, "pr-8", props.className)} />;
}

export function TextField(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      autoComplete="off"
      spellCheck={false}
      {...props}
      className={cn(controlClass, "font-mono", props.className)}
    />
  );
}

export function RunButton({
  loading,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading: boolean }) {
  return (
    <Button type="submit" disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </Button>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: "good" | "bad" | "warn" }) {
  return (
    <div className="rounded-lg border border-glass-border bg-glass-subtle p-3">
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div
        className={cn(
          "mt-1 break-words text-base font-semibold",
          tone === "good" && "text-green-500",
          tone === "bad" && "text-red-500",
          tone === "warn" && "text-amber-500"
        )}
      >
        {value}
      </div>
    </div>
  );
}

export function Pill({ tone, children }: { tone: "good" | "bad" | "warn" | "neutral"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        tone === "good" && "border-green-500/30 bg-green-500/10 text-green-500",
        tone === "bad" && "border-red-500/30 bg-red-500/10 text-red-500",
        tone === "warn" && "border-amber-500/30 bg-amber-500/10 text-amber-500",
        tone === "neutral" && "border-glass-border bg-glass-subtle text-muted-foreground"
      )}
    >
      {children}
    </span>
  );
}

/** "Add to report" and "Copy" for a finished result. */
export function ResultActions({ entry, copyText }: { entry: NewReportEntry; copyText: string }) {
  const add = useReportStore((s) => s.add);
  const notify = useNotification();
  const [added, setAdded] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    setAdded(false);
    setCopied(false);
  }, [entry]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      notify.success("Copied to clipboard");
    } catch {
      notify.error("Could not copy. Select the text and copy it manually.");
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        size="sm"
        variant="glass"
        disabled={added}
        onClick={() => {
          add(entry);
          setAdded(true);
          notify.success("Added to the report", { message: "Open Reports to review and export it." });
        }}
      >
        {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        {added ? "In report" : "Add to report"}
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={copy}>
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        Copy
      </Button>
    </div>
  );
}

export function AuthorisationNote() {
  return (
    <p className="text-xs text-muted-foreground">
      Only test systems you own or have permission to test. Checks run from this computer and are
      limited in speed and number.
    </p>
  );
}
