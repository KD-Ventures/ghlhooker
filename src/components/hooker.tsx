"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Send,
  Loader2,
  Settings2,
  AlertTriangle,
  CheckCircle2,
  Code2,
  ListChecks,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { checkWebhookUrl, isValidJson } from "@/lib/validation";
import { buildPayloadJson, nextId } from "@/lib/payload";
import { sendWebhook } from "@/lib/client";
import {
  DEFAULT_FIELD_KEYS,
  PRESET_FIELD_BY_KEY,
  PRESET_GROUPS,
} from "@/lib/ghl-fields";
import type { FieldRow, HeaderRow, HttpMethod, LogEntry } from "@/lib/types";
import { FieldEditor } from "./field-editor";
import { PresetPicker } from "./preset-picker";
import { AdvancedPanel } from "./advanced-panel";
import { ResponseView } from "./response-view";
import { SessionLog } from "./session-log";

const LOG_KEY = "ghlhooker.log.v1";

function makeRow(key: string): FieldRow {
  const preset = PRESET_FIELD_BY_KEY[key];
  return {
    id: nextId("f"),
    key,
    value: preset?.sample ?? "",
    type: preset?.type ?? "text",
    enabled: true,
  };
}

function initialRows(): FieldRow[] {
  return DEFAULT_FIELD_KEYS.map(makeRow);
}

export function Hooker() {
  const [url, setUrl] = useState("");
  const [rows, setRows] = useState<FieldRow[]>(initialRows);
  const [rawMode, setRawMode] = useState(false);
  const [rawBody, setRawBody] = useState("");

  const [advanced, setAdvanced] = useState(false);
  const [method, setMethod] = useState<HttpMethod>("POST");
  const [bearer, setBearer] = useState("");
  const [headers, setHeaders] = useState<HeaderRow[]>([]);

  const [sending, setSending] = useState(false);
  const [latest, setLatest] = useState<LogEntry | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);

  // Restore this session's history once, after mount (sessionStorage is
  // client-only, so this can't run during SSR or via a state initializer).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LOG_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as LogEntry[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of session history on mount
      setLog(parsed);
      setLatest(parsed[0] ?? null);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(LOG_KEY, JSON.stringify(log.slice(0, 50)));
    } catch {
      /* ignore */
    }
  }, [log]);

  const urlCheck = useMemo(() => checkWebhookUrl(url), [url]);
  const activeKeys = useMemo(() => new Set(rows.map((r) => r.key)), [rows]);

  const computedBody = useMemo(() => buildPayloadJson(rows), [rows]);
  const bodyToSend = rawMode ? rawBody : computedBody;
  const rawValid = !rawMode || isValidJson(rawBody);

  function togglePreset(key: string) {
    setRows((prev) =>
      prev.some((r) => r.key === key)
        ? prev.filter((r) => r.key !== key)
        : [...prev, makeRow(key)],
    );
  }

  function addGroup(groupId: string) {
    const group = PRESET_GROUPS.find((g) => g.id === groupId);
    if (!group) return;
    setRows((prev) => {
      const have = new Set(prev.map((r) => r.key));
      const additions = group.fields.filter((f) => !have.has(f.key)).map((f) => makeRow(f.key));
      return [...prev, ...additions];
    });
  }

  function addBlankField() {
    setRows((prev) => [...prev, { id: nextId("f"), key: "", value: "", type: "text", enabled: true }]);
  }

  function addBlankHeader() {
    setHeaders((prev) => [...prev, { id: nextId("h"), key: "", value: "", enabled: true }]);
  }

  function loadIntoRaw() {
    setRawBody(computedBody);
    setRawMode(true);
  }

  const canSend = urlCheck.ok && rawValid && !sending;

  async function handleSend() {
    if (!urlCheck.ok) {
      toast.error(urlCheck.error ?? "Fix the webhook URL first.");
      return;
    }
    if (!rawValid) {
      toast.error("The raw JSON body is not valid JSON.");
      return;
    }

    const outHeaders: Record<string, string> = { "content-type": "application/json" };
    for (const h of headers) {
      if (h.enabled && h.key.trim()) outHeaders[h.key.trim()] = h.value;
    }
    if (bearer.trim()) outHeaders["Authorization"] = `Bearer ${bearer.trim()}`;

    const request = {
      url: urlCheck.url,
      method,
      body: method === "GET" ? "" : bodyToSend,
      headers: outHeaders,
    };

    setSending(true);
    const result = await sendWebhook(request);
    setSending(false);

    const entry: LogEntry = {
      id: nextId("log"),
      at: Date.now(),
      request,
      ...(result.kind === "response"
        ? { response: result.data }
        : { error: result.data }),
    };

    setLatest(entry);
    setLog((prev) => [entry, ...prev].slice(0, 50));

    if (result.kind === "response") {
      if (result.data.ok) {
        toast.success(`Webhook delivered — ${result.data.status} ${result.data.statusText}`);
      } else {
        toast.warning(`Webhook responded ${result.data.status} ${result.data.statusText}`);
      }
    } else {
      toast.error(result.data.error);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6">
        {/* URL */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/15 text-xs font-bold text-brand">
                1
              </span>
              Webhook destination
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="url" className="sr-only">
              Webhook URL
            </Label>
            <Input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://services.leadconnectorhq.com/hooks/…/webhook-trigger/…"
              className={cn(
                "h-11 font-mono text-sm",
                url && !urlCheck.ok && "border-destructive focus-visible:ring-destructive",
              )}
              spellCheck={false}
              autoComplete="off"
            />
            {url && !urlCheck.ok && (
              <p className="flex items-center gap-1.5 text-sm text-destructive">
                <AlertTriangle className="h-3.5 w-3.5" /> {urlCheck.error}
              </p>
            )}
            {urlCheck.ok && urlCheck.warning && (
              <p className="flex items-center gap-1.5 text-sm text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" /> {urlCheck.warning}
              </p>
            )}
            {urlCheck.ok && urlCheck.isGhlWebhook && (
              <p className="flex items-center gap-1.5 text-sm text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Looks like a Go High Level Inbound Webhook. 🎯
              </p>
            )}
            {!url && (
              <p className="text-sm text-muted-foreground">
                In GHL: add an <span className="font-medium text-foreground">Inbound Webhook</span> trigger to your
                workflow, copy its URL, and paste it here.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Fields */}
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/15 text-xs font-bold text-brand">
                2
              </span>
              Payload fields
            </CardTitle>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {rawMode ? <Code2 className="h-3.5 w-3.5" /> : <ListChecks className="h-3.5 w-3.5" />}
              Raw JSON
              <Switch
                checked={rawMode}
                onCheckedChange={(v) => {
                  if (v) loadIntoRaw();
                  else setRawMode(false);
                }}
                aria-label="Toggle raw JSON mode"
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {rawMode ? (
              <div className="space-y-2">
                <Textarea
                  value={rawBody}
                  onChange={(e) => setRawBody(e.target.value)}
                  spellCheck={false}
                  rows={12}
                  className={cn(
                    "font-mono text-xs",
                    !rawValid && "border-destructive focus-visible:ring-destructive",
                  )}
                />
                {!rawValid && (
                  <p className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertTriangle className="h-3.5 w-3.5" /> This isn&apos;t valid JSON.
                  </p>
                )}
              </div>
            ) : (
              <>
                <PresetPicker activeKeys={activeKeys} onToggle={togglePreset} onAddGroup={addGroup} />
                <Separator />
                <FieldEditor rows={rows} onChange={setRows} onAddBlank={addBlankField} />
              </>
            )}
          </CardContent>
        </Card>

        {/* Advanced */}
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
            <CardTitle className="flex items-center gap-2 text-base text-muted-foreground">
              <Settings2 className="h-4 w-4" /> Advanced (optional)
            </CardTitle>
            <Switch checked={advanced} onCheckedChange={setAdvanced} aria-label="Toggle advanced options" />
          </CardHeader>
          {advanced && (
            <CardContent>
              <AdvancedPanel
                method={method}
                setMethod={setMethod}
                bearer={bearer}
                setBearer={setBearer}
                headers={headers}
                setHeaders={setHeaders}
                onAddHeader={addBlankHeader}
              />
            </CardContent>
          )}
        </Card>

        {/* Send */}
        <div className="sticky bottom-4 z-10">
          <Button
            size="lg"
            className="h-12 w-full bg-brand text-base font-semibold text-primary-foreground shadow-lg hover:bg-brand/90"
            disabled={!canSend}
            onClick={handleSend}
          >
            {sending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Sending…
              </>
            ) : (
              <>
                <Send className="h-5 w-5" /> Send test webhook
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Right column: response + log */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Latest response</CardTitle>
          </CardHeader>
          <CardContent>
            {latest ? (
              <ResponseView entry={latest} />
            ) : (
              <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
                Send a test to see the status code and response from your webhook here.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session log</CardTitle>
          </CardHeader>
          <CardContent>
            <SessionLog entries={log} onClear={() => setLog([])} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
