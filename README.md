# THANXIEE DEV — Dashboard

A standalone React 18 + Vite dashboard frontend. The package is intentionally dashboard-only; it does not contain or modify the WhatsApp bot runtime.

## Included dashboard modules

- **Overview:** workspace landing page, service status, quick links and metric placeholders that do not invent live counts.
- **Private inbox:** responsive conversation list, search, All/Unread/Pinned filters, conversation view, composer and locally persisted preview messages.
- **Group chats:** group list, member-count display, search, filters, responsive conversation view and locally persisted preview messages.
- **THANXIE AI:** assistant workspace, prompt suggestions, new-chat action and locally persisted prompt history. AI answers are not generated until a secure server endpoint is configured.
- **Session manager UI:** QR/OTP selection, searchable international calling-code selector, all supported country calling codes from libphonenumber metadata, and bundled real SVG country flags (not emoji). Zimbabwe (+263) is the default; the international number preview updates as the user types. QR generation, pairing-code requests and session lifecycle are not live without the bot API.
- **Members, VIP and activity:** dashboard destinations and setup states reserved for protected server/database workflows.
- **Settings:** General, Account, Appearance, Notifications, Security and Integrations tabs. Preview appearance and notification preferences persist in this browser.
- **Help & support:** getting-started, technical support and safety/privacy entry points.
- **Navigation:** responsive sidebar/drawer, workspace switcher, profile menu, notifications panel, breadcrumb, global page search (`Ctrl/Cmd + K`) and Lucide SVG icons.
- **Authentication:** Supabase email/password sign-in when public project URL and anon/publishable key are configured.
- **UX/accessibility:** loading and sign-in error states, disabled-state explanations, keyboard focus indicators, reduced-motion support and layouts designed down to 320px.

## Country calling codes and flags

The OTP phone-number control uses `libphonenumber-js` country/calling-code metadata and the `flag-icons` SVG flag assets. The selector is searchable by country name, ISO region code or calling code, and defaults to Zimbabwe (+263). The calling-code list is generated from the library metadata rather than a manually maintained partial list.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build

```bash
npm run build
```

## Environment variables

- `VITE_SUPABASE_URL`: Supabase project URL.
- `VITE_SUPABASE_ANON_KEY`: Supabase anon/publishable key (safe for browser use only with correct RLS).
- `VITE_API_BASE_URL`: trusted backend API origin; reserved for authenticated server workflows.

Never place a Supabase service-role key, WhatsApp session credential, encryption key or AI provider secret in any `VITE_` variable or browser bundle.

## Supabase database foundation

A starting schema and row-level security migration is included at `supabase/migrations/001_dashboard_core.sql`. It defines profiles, workspaces, workspace membership, direct/group conversations, messages, AI conversation history, user preferences, notifications, VIP membership records and activity logs. Review and apply it in the intended Supabase project, then test every policy with separate owner/admin/member accounts before production use. The current React screens are not yet wired to these tables.

## Honest integration status

| Capability | Current state |
|---|---|
| Dashboard layout, navigation and responsive UI | Included |
| Supabase email/password authentication | Implemented when configured; not verified against your project yet |
| Preview inbox/group composer | Works locally; browser-local preview only, not delivered to other users |
| Preview AI prompt history | Works locally; no AI answers until a server-side AI endpoint is connected |
| Appearance/notification preferences | Saved in this browser; not synced across devices |
| Session QR/OTP workflow | UI only; requires the existing bot service API |
| Members, VIP and activity data/actions | UI destinations and schema foundation; server/database integration still required |
| Realtime messages, file uploads and push notifications | Not connected |

This package is a polished dashboard frontend and database foundation, not a fully deployed live messaging/AI/bot-management service. Production completion requires your Supabase project, backend API endpoints, role model, storage configuration, AI provider configuration and bot API contract, followed by end-to-end testing. The bot source/runtime remains outside this dashboard package.
