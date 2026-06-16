"use client";

import { Check, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { PRESET_GROUPS } from "@/lib/ghl-fields";

interface Props {
  /** Keys currently present in the editor, so we can show them as added. */
  activeKeys: Set<string>;
  onToggle: (key: string) => void;
  onAddGroup: (groupId: string) => void;
}

export function PresetPicker({ activeKeys, onToggle, onAddGroup }: Props) {
  return (
    <Tabs defaultValue={PRESET_GROUPS[0].id}>
      <TabsList className="flex w-full flex-wrap">
        {PRESET_GROUPS.map((g) => (
          <TabsTrigger key={g.id} value={g.id} className="text-xs">
            {g.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {PRESET_GROUPS.map((g) => (
        <TabsContent key={g.id} value={g.id} className="mt-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">{g.description}</p>
            <button
              type="button"
              onClick={() => onAddGroup(g.id)}
              className="shrink-0 text-xs font-medium text-brand hover:underline"
            >
              Add all
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {g.fields.map((f) => {
              const active = activeKeys.has(f.key);
              return (
                <Badge
                  key={f.key}
                  variant={active ? "default" : "outline"}
                  onClick={() => onToggle(f.key)}
                  className={cn(
                    "cursor-pointer select-none gap-1 py-1 transition-colors",
                    active
                      ? "bg-brand text-primary-foreground hover:bg-brand/90"
                      : "hover:border-brand hover:text-brand",
                  )}
                  title={`${f.key}: ${f.sample}`}
                >
                  {active ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  {f.label}
                </Badge>
              );
            })}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
