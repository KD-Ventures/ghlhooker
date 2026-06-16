"use client";

import { Trash2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { HeaderRow, HttpMethod } from "@/lib/types";

const METHODS: HttpMethod[] = ["POST", "GET", "PUT", "PATCH", "DELETE"];

interface Props {
  method: HttpMethod;
  setMethod: (m: HttpMethod) => void;
  bearer: string;
  setBearer: (v: string) => void;
  headers: HeaderRow[];
  setHeaders: (h: HeaderRow[]) => void;
  onAddHeader: () => void;
}

export function AdvancedPanel({
  method,
  setMethod,
  bearer,
  setBearer,
  headers,
  setHeaders,
  onAddHeader,
}: Props) {
  function update(id: string, patch: Partial<HeaderRow>) {
    setHeaders(headers.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }
  function remove(id: string) {
    setHeaders(headers.filter((h) => h.id !== id));
  }

  return (
    <div className="space-y-5 rounded-md border border-border bg-muted/30 p-4">
      <p className="text-xs text-muted-foreground">
        Optional. A standard GHL Inbound Webhook needs none of this — it just accepts a POST
        with JSON. Use these only if your endpoint requires authentication or a different method.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs">HTTP Method</Label>
          <Select value={method} onValueChange={(v) => setMethod(v as HttpMethod)}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {METHODS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs" htmlFor="bearer">
            Bearer Token
          </Label>
          <Input
            id="bearer"
            value={bearer}
            placeholder="Paste token (sent as Authorization: Bearer …)"
            onChange={(e) => setBearer(e.target.value)}
            className="h-9 font-mono text-xs"
            type="password"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Custom Headers</Label>
        {headers.length === 0 && (
          <p className="text-xs text-muted-foreground">No custom headers.</p>
        )}
        {headers.map((h) => (
          <div key={h.id} className="flex items-center gap-2">
            <Switch
              checked={h.enabled}
              onCheckedChange={(v) => update(h.id, { enabled: v })}
              aria-label="Include header"
            />
            <Input
              value={h.key}
              placeholder="Header-Name"
              onChange={(e) => update(h.id, { key: e.target.value })}
              className="h-9 flex-1 font-mono text-xs"
            />
            <Input
              value={h.value}
              placeholder="value"
              onChange={(e) => update(h.id, { value: e.target.value })}
              className="h-9 flex-1 font-mono text-xs"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
              onClick={() => remove(h.id)}
              aria-label="Remove header"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={onAddHeader}>
          <Plus className="h-4 w-4" /> Add header
        </Button>
      </div>
    </div>
  );
}
