import React, { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/shared/components/ui";
import { Loader2, X } from "@/shared/icons";
import { controlClass } from "@/features/diagnostics/components/parts";
import type { CustomRules } from "../grouping";

/** Shared frame: dim backdrop, centered card, focus kept inside, Esc closes. */
function Frame({
  open,
  onClose,
  title,
  description,
  initialFocus,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Element that should receive focus when the dialog opens (instead of the close button). */
  initialFocus?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby={description ? "dialog-desc" : undefined}
          onOpenAutoFocus={(event) => {
            if (initialFocus?.current) {
              event.preventDefault();
              initialFocus.current.focus();
            }
          }}
          className="fixed left-1/2 top-[14%] z-50 w-[min(520px,calc(100vw-2rem))] -translate-x-1/2 space-y-4 rounded-xl border border-glass-border bg-background p-5 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
              {description && (
                <Dialog.Description id="dialog-desc" className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close" className="h-8 w-8 shrink-0">
                <X className="h-4 w-4" />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export interface EndRequest {
  label: string;
  /** Processes that will be ended. */
  count: number;
  /** Processes skipped because Windows (or CyberDesk) needs them. */
  protectedCount: number;
  /** Processes skipped because ending them needs administrator rights. */
  adminCount: number;
  names: string[];
}

export function ConfirmEndDialog({ request, busy, onConfirm, onClose }: { request: EndRequest | null; busy: boolean; onConfirm: () => void; onClose: () => void }) {
  const open = request !== null;
  const cancel = useRef<HTMLButtonElement>(null);
  const shown = request?.names.slice(0, 6) ?? [];
  return (
    <Frame
      open={open}
      onClose={onClose}
      title={request ? `End ${request.label}?` : "End task"}
      description="The program is closed immediately. Anything you have not saved in it is lost."
      initialFocus={cancel}
    >
      {request && (
        <>
          <div className="rounded-lg border border-glass-border bg-glass-subtle p-3 text-sm">
            <div className="font-medium">
              {request.count} process{request.count === 1 ? "" : "es"} will be ended
            </div>
            <ul className="mt-1.5 space-y-0.5 font-mono text-xs text-muted-foreground">
              {shown.map((n, i) => (
                <li key={`${n}-${i}`}>{n}</li>
              ))}
              {request.names.length > shown.length && <li>and {request.names.length - shown.length} more</li>}
            </ul>
            {request.protectedCount > 0 && (
              <p className="mt-2 text-xs text-amber-500">
                {request.protectedCount} protected process{request.protectedCount === 1 ? " is" : "es are"} skipped: Windows or CyberDesk needs {request.protectedCount === 1 ? "it" : "them"}.
              </p>
            )}
            {request.adminCount > 0 && (
              <p className="mt-2 text-xs text-amber-500">
                {request.adminCount} process{request.adminCount === 1 ? "" : "es"} skipped: Windows only lets an administrator end {request.adminCount === 1 ? "it" : "them"}.
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button ref={cancel} variant="ghost" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={onConfirm} disabled={busy || request.count === 0}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              End {request.count === 1 ? "task" : `${request.count} processes`}
            </Button>
          </div>
        </>
      )}
    </Frame>
  );
}

export interface MoveRequest {
  label: string;
  processNames: string[];
  serviceNames: string[];
}

export function MoveDialog({ request, choices, onApply, onClose }: { request: MoveRequest | null; choices: string[]; onApply: (group: string) => void; onClose: () => void }) {
  const [name, setName] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (request) setName("");
  }, [request]);

  const clean = name.trim();
  const tooLong = clean.length > 60;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (clean && !tooLong) onApply(clean);
  };

  return (
    <Frame
      open={request !== null}
      onClose={onClose}
      title={request ? `Move ${request.label}` : "Move"}
      description="Pick an existing group or type a new name. Every process with the same program name follows."
      initialFocus={input}
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Group name</span>
          <input ref={input} list="task-group-choices" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Work apps" className={controlClass} />
          <datalist id="task-group-choices">
            {choices.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {tooLong && <span className="block text-xs text-red-500">Use 60 characters or fewer.</span>}
        </label>
        <div className="flex flex-wrap gap-1.5">
          {choices.slice(0, 8).map((c) => (
            <button key={c} type="button" onClick={() => setName(c)} className="rounded-full border border-glass-border bg-glass-subtle px-2.5 py-1 text-xs text-muted-foreground transition hover:text-foreground">
              {c}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!clean || tooLong}>
            Move
          </Button>
        </div>
      </form>
    </Frame>
  );
}

export function RulesDialog({
  open,
  rules,
  onClose,
  onRemove,
  onReset,
  onExport,
  onImport,
}: {
  open: boolean;
  rules: CustomRules;
  onClose: () => void;
  onRemove: (key: string) => void;
  onReset: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}) {
  const entries = Object.entries(rules).sort(([a], [b]) => a.localeCompare(b));
  const file = useRef<HTMLInputElement>(null);
  return (
    <Frame
      open={open}
      onClose={onClose}
      title="Your groups"
      description="Changes you made to the grouping. They live in memory only: export them to keep them, and import next time."
    >
      {entries.length === 0 ? (
        <p className="rounded-lg border border-glass-border bg-glass-subtle p-4 text-sm text-muted-foreground">
          You have not moved anything yet. Drag a program onto a group, or use the ... menu on a row and choose Move to group.
        </p>
      ) : (
        <ul className="max-h-64 space-y-1 overflow-y-auto">
          {entries.map(([key, group]) => (
            <li key={key} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-foreground/[0.04]">
              <span className="min-w-0 flex-1 truncate font-mono text-xs">{key.replace(/^(proc|svc):/, (m) => (m === "svc:" ? "service " : ""))}</span>
              <span className="text-muted-foreground">to</span>
              <span className="max-w-[40%] truncate font-medium">{group}</span>
              <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Remove rule for ${key}`} onClick={() => onRemove(key)}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <Button variant="glass" size="sm" onClick={onExport} disabled={entries.length === 0}>
            Export
          </Button>
          <Button variant="glass" size="sm" onClick={() => file.current?.click()}>
            Import
          </Button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const picked = e.target.files?.[0];
              e.target.value = "";
              if (picked) onImport(picked);
            }}
          />
        </div>
        <Button variant="ghost" size="sm" onClick={onReset} disabled={entries.length === 0}>
          Reset all
        </Button>
      </div>
    </Frame>
  );
}
