"use client";

import { Trash2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FieldRow, FieldType } from "@/lib/types";

interface Props {
  rows: FieldRow[];
  onChange: (rows: FieldRow[]) => void;
  onAddBlank: () => void;
}

export function FieldEditor({ rows, onChange, onAddBlank }: Props) {
  function update(id: string, patch: Partial<FieldRow>) {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function remove(id: string) {
    onChange(rows.filter((r) => r.id !== id));
  }

  return (
    <div className="space-y-2">
      {rows.length === 0 && (
        <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
          No fields yet. Add fields from the presets above or create your own.
        </p>
      )}

      {rows.map((row) => (
        <div
          key={row.id}
          className="flex items-center gap-2 rounded-md border border-border bg-card/40 p-2"
        >
          <Switch
            checked={row.enabled}
            onCheckedChange={(v) => update(row.id, { enabled: v })}
            aria-label={`Include ${row.key || "field"}`}
          />
          <Input
            value={row.key}
            placeholder="field_name"
            onChange={(e) => update(row.id, { key: e.target.value })}
            className="h-9 flex-1 font-mono text-xs sm:text-sm"
            aria-label="Field name"
          />
          <Input
            value={row.value}
            placeholder="value"
            onChange={(e) => update(row.id, { value: e.target.value })}
            className="h-9 flex-1 text-xs sm:text-sm"
            aria-label="Field value"
          />
          <Select
            value={row.type}
            onValueChange={(v) => update(row.id, { type: v as FieldType })}
          >
            <SelectTrigger className="h-9 w-[88px] shrink-0 text-xs" aria-label="Field type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">text</SelectItem>
              <SelectItem value="number">number</SelectItem>
              <SelectItem value="boolean">boolean</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
            onClick={() => remove(row.id)}
            aria-label={`Remove ${row.key || "field"}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      <Button type="button" variant="outline" size="sm" onClick={onAddBlank} className="mt-1">
        <Plus className="h-4 w-4" /> Add custom field
      </Button>
    </div>
  );
}
