import { Webhook } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-20">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand">
            <Webhook className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">GHL Hooker</span>
            <span className="block text-xs text-muted-foreground">Webhook tester for Go High Level</span>
          </div>
        </div>
        <a
          href="https://github.com/KD-Ventures/ghlhooker"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          Open source ↗
        </a>
      </div>
    </header>
  );
}
