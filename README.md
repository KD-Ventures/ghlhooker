# GHL Hooker

**A dead-simple webhook tester for Go High Level workflows.** Paste your Inbound
Webhook URL, one-click the contact / opportunity / custom fields you want to
send, and fire a test payload. GHL captures the payload so you can start mapping
fields in your workflow — no Postman account, no auth headers, no setup.

🔗 **Live:** [ghlhooker.com](https://ghlhooker.com)

---

## Why this exists

To start an **Inbound Webhook** trigger in a GHL workflow, GHL needs to *receive
a sample payload* before it can show you the fields to map. The usual way to send
that sample is Postman — which means creating an account, learning the UI, and
fiddling with auth/bearer tokens you almost never need for a GHL webhook.

GHL Hooker collapses that to three steps:

1. **Paste** the Inbound Webhook URL.
2. **Click** the fields you want (pre-loaded with the common GHL contact fields).
3. **Send.** Read the status code and response right there.

Authentication headers and bearer tokens are tucked behind an optional
**Advanced** toggle — because a standard GHL Inbound Webhook doesn't need them.

---

## How it works

```
┌──────────────────────────────────────────────────────────────────┐
│  Browser (the GHL Hooker UI)                                       │
│                                                                    │
│   1. Webhook URL ──▶ checkWebhookUrl()  ── live validation         │
│                                            • valid URL?            │
│                                            • is it a GHL hook? 🎯   │
│                                                                    │
│   2. Field presets ──▶ FieldEditor ──▶ buildPayload() ──▶ JSON     │
│      (Contact / Address / Opportunity / Account / custom)          │
│                                                                    │
│   3. [Send test webhook]                                           │
│            │                                                       │
│            ▼  POST /api/send  { url, method, body, headers }       │
└────────────┼───────────────────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────────────┐
│  /api/send  (Next.js Route Handler, Node runtime)                  │
│                                                                    │
│   • checkHostAllowed()  ── SSRF guard (blocks localhost / private  │
│                            IPs / cloud-metadata addresses)         │
│   • fetch(url, …)        ── 15s timeout, 1 MB response cap          │
│   • returns { status, statusText, durationMs, headers, body, json }│
└────────────┼───────────────────────────────────────────────────────┘
             │
             ▼
        Your Go High Level Inbound Webhook
        (services.leadconnectorhq.com/hooks/…/webhook-trigger/…)
```

**Why the request goes through our own `/api/send` route instead of straight
from the browser:** a browser `fetch()` to a GHL webhook would be blocked by
CORS, and the browser won't let you set arbitrary headers. The server-side proxy
forwards the request cleanly, measures timing, and safely reads the response
back — while an SSRF guard keeps the open proxy from being pointed at internal
infrastructure.

**Nothing is persisted server-side.** The session log lives only in your
browser's `sessionStorage` and is gone when you close the tab.

---

## The GHL field presets

Sending realistic-but-fake sample values is what makes GHL "capture" the fields.
Presets are grouped the way a GHL builder thinks (see
[`src/lib/ghl-fields.ts`](src/lib/ghl-fields.ts)):

| Group        | Example fields                                                    |
| ------------ | ----------------------------------------------------------------- |
| Contact      | `first_name`, `last_name`, `email`, `phone`, `tags`, `source`, …  |
| Address      | `address1`, `city`, `state`, `postal_code`, `country`, `website`  |
| Opportunity  | `opportunity_name`, `pipeline_stage`, `status`, `monetary_value`  |
| Account      | `location_id`, `calendar_id`, `user_id`                           |

Each field can be toggled on/off, edited, retyped (`text` / `number` /
`boolean`), or removed — and you can add any custom field. There's also a **Raw
JSON** mode for full control over the body.

---

## Tech stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** components
- **Vitest** for unit tests
- Deployed on **Vercel**

---

## Local development

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

### Tests

```bash
pnpm test           # run unit tests once
pnpm test:watch     # watch mode
pnpm test:coverage  # with coverage
```

The test suite covers the pure logic that matters:

- `checkWebhookUrl` — URL validation, GHL-host detection, http/https warnings
- `buildPayload` / `coerceValue` — payload assembly and type coercion
- `checkHostAllowed` — the SSRF guard (private ranges, IPv6, metadata, etc.)
- `ghl-fields` — preset integrity (unique keys, valid samples, defaults resolve)

### Build / lint

```bash
pnpm build
pnpm lint
```

---

## Project structure

```
src/
├── app/
│   ├── api/send/route.ts   # server-side proxy + SSRF guard
│   ├── layout.tsx          # dark theme, fonts, toaster
│   ├── page.tsx            # hero + <Hooker/>
│   └── globals.css         # theme tokens (teal brand accent)
├── components/
│   ├── hooker.tsx          # main stateful orchestrator
│   ├── field-editor.tsx    # key/value/type rows
│   ├── preset-picker.tsx   # one-click GHL field chips
│   ├── advanced-panel.tsx  # method, bearer token, custom headers
│   ├── response-view.tsx   # status badge + body + headers
│   ├── session-log.tsx     # per-session sent/received history
│   └── ui/                 # shadcn components
└── lib/
    ├── ghl-fields.ts       # GHL field presets   (+ .test.ts)
    ├── validation.ts       # URL / JSON checks   (+ .test.ts)
    ├── payload.ts          # payload builder     (+ .test.ts)
    ├── ssrf.ts             # outbound host guard (+ .test.ts)
    ├── client.ts           # browser → /api/send helper
    └── types.ts            # shared types
```

---

## Security notes

- The `/api/send` proxy only allows `http`/`https` and **blocks** loopback,
  private (RFC 1918), CGNAT, link-local, IPv6 ULA/loopback, and the
  `169.254.169.254` cloud-metadata address.
- Requests time out after 15s; response bodies are capped at 1 MB.
- Redirects are **not** followed (`redirect: "manual"`) to avoid redirect-based
  SSRF bypasses.

---

## License

MIT © KD Ventures. Not affiliated with HighLevel / Go High Level.
