"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Clock, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LogEntry } from "@/lib/types";

export function statusTone(status: number): "ok" | "warn" | "error" {
  if (status >= 200 && status < 300) return "ok";
  if (status >= 300 && status < 400) return "warn";
  return "error";
}

const toneClass: Record<string, string> = {
  ok: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  warn: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  error: "bg-red-500/15 text-red-400 border-red-500/30",
};

export function ResponseView({ entry }: { entry: LogEntry }) {
  const [showHeaders, setShowHeaders] = useState(false);

  if (entry.error) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={cn("gap-1", toneClass.error)}>
            <XCircle className="h-3.5 w-3.5" /> Failed
          </Badge>
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {entry.error.code.replace("_", " ")}
          </span>
        </div>
        <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {entry.error.error}
        </p>
      </div>
    );
  }

  const res = entry.response!;
  const tone = statusTone(res.status);
  const bodyText = res.json !== null ? JSON.stringify(res.json, null, 2) : res.body;
  const headerEntries = Object.entries(res.headers);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className={cn("gap-1 font-mono", toneClass[tone])}>
          {tone === "ok" ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <XCircle className="h-3.5 w-3.5" />
          )}
          {res.status} {res.statusText}
        </Badge>
        <Badge variant="secondary" className="gap-1 font-mono text-xs">
          <Clock className="h-3 w-3" />
          {res.durationMs} ms
        </Badge>
        {tone === "ok" && (
          <span className="text-xs text-emerald-400">
            Delivered — GHL should now show this payload for field mapping.
          </span>
        )}
      </div>

      <div className="overflow-hidden rounded-md border border-border">
        <div className="border-b border-border bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">
          Response body
        </div>
        <pre className="max-h-72 overflow-auto bg-card/40 p-3 text-xs leading-relaxed">
          <code className="font-mono">{bodyText || "(empty response body)"}</code>
        </pre>
      </div>

      {headerEntries.length > 0 && (
        <div className="rounded-md border border-border">
          <button
            type="button"
            onClick={() => setShowHeaders((s) => !s)}
            className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <span>Response headers ({headerEntries.length})</span>
            <ChevronDown className={cn("h-4 w-4 transition-transform", showHeaders && "rotate-180")} />
          </button>
          {showHeaders && (
            <dl className="grid gap-px border-t border-border bg-border text-xs">
              {headerEntries.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,180px)_1fr] gap-2 bg-card/40 px-3 py-1.5">
                  <dt className="truncate font-mono text-muted-foreground">{k}</dt>
                  <dd className="break-all font-mono">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
