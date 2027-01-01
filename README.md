<div align="center">

<img src="public/readme-banner.svg" alt="WANNA-CRY Dashboard — Control Centre" width="100%">

# WANNA-CRY DASHBOARD

### One control centre. Your connected WhatsApp workspace.

**The web control centre for WANNA-CRY THANXIEE — account access, pairing, workspaces and bot operations.**

<p>
  <a href="https://thanxie-dev.vercel.app"><img alt="Open dashboard" src="https://img.shields.io/badge/LAUNCH-Dashboard-16A34A?style=for-the-badge&logo=vercel&logoColor=white"></a>
  <a href="https://wanna-cry.onrender.com/health"><img alt="Bot API health" src="https://img.shields.io/badge/BOT%20API-Health%20Check-111827?style=for-the-badge&logo=render&logoColor=white"></a>
  <a href="https://github.com/ThanxieeDev/wanna-cry-thanxiee-dashboard"><img alt="Dashboard source" src="https://img.shields.io/badge/SOURCE-GitHub-181717?style=for-the-badge&logo=github&logoColor=white"></a>
</p>

<p>
  <a href="https://wa.me/263780706629"><img alt="WhatsApp support" src="https://img.shields.io/badge/WHATSAPP-Support-25D366?style=for-the-badge&logo=whatsapp&logoColor=white"></a>
  <a href="https://github.com/ThanxieeDev"><img alt="Developer GitHub" src="https://img.shields.io/badge/DEVELOPER-THANXIEE%20DEV-181717?style=for-the-badge&logo=github&logoColor=white"></a>
  <a href="https://thanxie-dev.vercel.app/portfolio.html"><img alt="Portfolio" src="https://img.shields.io/badge/PORTFOLIO-Explore-7C3AED?style=for-the-badge&logo=vercel&logoColor=white"></a>
</p>

</div>

---

## ✦ The control centre

WANNA-CRY Dashboard is the companion web application for the WANNA-CRY THANXIEE bot. It provides a browser-based workspace for users and administrators to manage access and interact with connected bot services.

## ◈ Dashboard capabilities

- **Authentication** — Supabase sign-in and account settings.
- **WhatsApp sessions** — pairing flow, session status and session controls through the bot API.
- **Workspaces** — member invitations, role management and activity history.
- **Owner administration** — privileged operations gated by server-side owner authorization.
- **VIP management** — passcode generation and revocation where enabled by the bot API.
- **Integration health** — visibility into configured bot/API connections.

Availability of individual operations depends on the matching bot API routes, Supabase schema and deployment environment being configured correctly.

## ⌘ Technology

| Layer | Technology |
|---|---|
| UI | React 18 · React Router |
| Build tooling | Vite 6 |
| Icons | Lucide React |
| Authentication and data | Supabase Auth · PostgreSQL |
| Bot connection | WANNA-CRY THANXIEE API |
| Hosting | Vercel |

## ⌁ Run locally

**Requirements:** Node.js 22 or newer and npm.

```bash
git clone https://github.com/ThanxieeDev/wanna-cry-thanxiee-dashboard.git
cd wanna-cry-thanxiee-dashboard
npm install
cp .env.example .env
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## ⚙ Environment variables

Configure these values in Vercel → Project → Settings → Environment Variables, and in your local `.env` file for development.

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
| `VITE_API_BASE_URL` | Base URL of the deployed bot API |

Only public client credentials belong in browser variables. **Never** expose the Supabase service-role key, WhatsApp session data, encryption keys or provider secrets in a `VITE_*` variable.

## ◈ Database and authorization

1. Apply the required workspace and membership schema migrations in Supabase.
2. Apply `supabase/migrations/20270101_dashboard_admin_features.sql` from the bot repository for the workspace activity timeline. This migration assumes the existing `workspaces`, `workspace_members` and `has_workspace_role(...)` objects are already installed.
3. Configure the owner's Supabase Auth UUID in the bot service's server-only `OWNER_AUTH_USER_IDS` variable.
4. Configure the bot service's `DASHBOARD_ORIGIN` to the exact deployed dashboard origin.
5. Keep all privileged checks in the server API; hiding a button in the browser is not authorization.

Database changes must be reviewed against the live schema before applying them. Back up important data before running migrations.

## ⇄ Connected platform

<div align="center">

<a href="https://www.whatsapp.com/"><img alt="WhatsApp" src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white"></a>
<a href="https://github.com/ThanxieeDev/wanna-cry-thanxiee-dashboard"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white"></a>
<a href="https://vercel.com/"><img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white"></a>
<a href="https://render.com/"><img alt="Render" src="https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=111827"></a>
<a href="https://supabase.com/"><img alt="Supabase" src="https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=111827"></a>
<a href="https://react.dev/"><img alt="React" src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=111827"></a>

</div>

| Destination | Open |
|---|---|
| Live dashboard | [thanxie-dev.vercel.app](https://thanxie-dev.vercel.app) |
| Bot API health | [wanna-cry.onrender.com/health](https://wanna-cry.onrender.com/health) |
| Bot repository | [WANNA-CRY THANXIEE](https://github.com/ThanxieeDev/wanna-cry) |
| Developer profile | [GitHub · THANXIEE DEV](https://github.com/ThanxieeDev) |
| Developer portfolio | [THANXIEE DEV Portfolio](https://thanxie-dev.vercel.app/portfolio.html) |
| WhatsApp support | [Contact developer](https://wa.me/263780706629) |

## ♡ Credits

Designed and maintained by **THANXIEE DEV**.

<div align="center">

**WANNA-CRY DASHBOARD** · The command centre for your connected bot.

</div>
