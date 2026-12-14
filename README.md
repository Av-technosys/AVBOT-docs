# AV Bot documentation

A standalone Next.js App Router documentation app using Tailwind CSS and official
shadcn/ui Base UI components. All documentation lives under `/docs`; `/` redirects
to `/docs`.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/docs`. To use another port:

```bash
npm run dev -- --port 3002
```

## Pages

| Route                 | Content                                                                      |
| --------------------- | ---------------------------------------------------------------------------- |
| `/docs`               | Overview, guide navigation, and first API request                            |
| `/docs/integration`   | Prerequisites, tenant authentication, connections, and inbox embedding       |
| `/docs/template`      | Template lifecycle, dynamic parameters, media, buttons, and sender selection |
| `/docs/whatsapp`      | Direct/SQS send paths, tenant rate limits, delivery, inbox, and webhooks     |
| `/docs/external-apis` | Message history, filters/pagination, saved S3 attachment downloads, template APIs, errors, and retries |

The app includes a responsive shadcn sidebar, active route highlighting, mobile
navigation, keyboard-accessible search (`Cmd/Ctrl+K`), code-copy buttons, cURL and
JavaScript example tabs, and a section index on wide screens.

## Update the documentation

- Page content: `app/docs/**/page.tsx`.
- Navigation, search headings, section index, and shared examples: `lib/docs.ts`.
- Backend origin: `BACKEND_URL` in `lib/constants.ts`; `API_BASE_URL` and all
  backend request examples derive from it. Change this one value to update the
  documentation app’s backend origin.
- Shared article and navigation components: `components/docs/`.
- Official shadcn/ui components: `components/ui/`; configuration: `components.json`.
- Theme and article typography: `app/globals.css`.

The shadcn configuration, shared UI component sources, utility, mobile hook, and
light/dark theme are copied from `../client`. The shared section at the start of
`app/globals.css` matches the client theme exactly, including colors, font stacks,
radius, shadows, and tracking. Documentation content styles follow that section
and use its theme tokens. When updating the design, keep both projects in sync.

When adding a guide, create its page under `app/docs/`, add its entry and section
IDs to `lib/docs.ts`, and use the shared `DocArticle` and `Section` components.
Keep section IDs consistent so search and the table of contents link correctly.

The site does not call the API or send WhatsApp messages. Examples contain
tenant/token placeholders and the shared configured backend origin; readers run
them from their integration backend. No API token or database connection is required to
run the documentation app.

Content follows the implementation in `../server`, especially `PUBLIC_API.md`,
`CHAT.md`, the public API controllers, and the shared WhatsApp rate limiter.

## Verify and build

```bash
npx tsc --noEmit
npm run build
npm run start
```

Typography uses the same font stacks and fallbacks as the client, with no
separate Google Font loading. All current documentation pages are statically
prerendered.
