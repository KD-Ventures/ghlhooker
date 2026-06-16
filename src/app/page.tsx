import { SiteHeader } from "@/components/site-header";
import { Hooker } from "@/components/hooker";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <section className="mb-8 max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Fire a test webhook into Go High Level in seconds.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Paste your Inbound Webhook URL, click the contact, opportunity, or custom fields you
            want to send, and hit one button. GHL captures the payload so you can start mapping
            fields in your workflow — no Postman account, no auth headers, no setup.
          </p>
        </section>

        <Hooker />
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            GHL Hooker — a free tool by{" "}
            <a href="https://github.com/KD-Ventures" className="text-brand hover:underline">
              KD Ventures
            </a>
            . Not affiliated with HighLevel.
          </span>
          <span>Nothing you send is stored on our servers.</span>
        </div>
      </footer>
    </>
  );
}
