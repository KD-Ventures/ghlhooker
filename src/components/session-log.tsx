"use client";

import { useState } from "react";
import { Trash2, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { statusTone } from "./response-view";
import type { LogEntry } from "@/lib/types";

function timeLabel(at: number): string {
  try {
    return new Date(at).toLocaleTimeString();
  } catch {
    return "";
  }
}

export function SessionLog({
  entries,
  onClear,
}: {
  entries: LogEntry[];
  onClear: () => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (entries.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
        Nothing sent yet this session. Your test history will appear here.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {entries.length} request{entries.length === 1 ? "" : "s"} this session
        </span>
        <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={onClear}>
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </Button>
      </div>

      <ul className="space-y-1.5">
        {entries.map((e) => {
          const failed = !!e.error;
          const status = e.response?.status;
          const tone = failed ? "error" : status ? statusTone(status) : "error";
          const open = openId === e.id;
          return (
            <li key={e.id} className="rounded-md border border-border bg-card/40">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : e.id)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs"
              >
                <span
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full",
                    tone === "ok" && "bg-emerald-400",
                    tone === "warn" && "bg-amber-400",
                    tone === "error" && "bg-red-400",
                  )}
                />
                <span className="font-mono text-muted-foreground">{e.request.method}</span>
                <span className="flex-1 truncate font-mono">{e.request.url}</span>
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {failed ? "ERR" : status}
                </Badge>
                <span className="hidden shrink-0 text-muted-foreground sm:inline">{timeLabel(e.at)}</span>
              </button>
              {open && (
                <div className="space-y-3 border-t border-border px-3 py-3">
                  <div>
                    <p className="mb-1 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      <ArrowUpRight className="h-3 w-3" /> Sent
                    </p>
                    <pre className="max-h-48 overflow-auto rounded bg-muted/40 p-2 text-[11px]">
                      <code className="font-mono">{e.request.body || "(no body)"}</code>
                    </pre>
                  </div>
                  <div>
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      Received
                    </p>
                    <pre className="max-h-48 overflow-auto rounded bg-muted/40 p-2 text-[11px]">
                      <code className="font-mono">
                        {failed
                          ? e.error!.error
                          : e.response!.json !== null
                            ? JSON.stringify(e.response!.json, null, 2)
                            : e.response!.body || "(empty)"}
                      </code>
                    </pre>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
