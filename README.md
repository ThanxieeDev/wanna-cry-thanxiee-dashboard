<div align="center">

<img src="public/readme-banner.svg" alt="WANNA-CRY Dashboard" width="100%">

# WANNA-CRY Dashboard

**Your control centre for WhatsApp sessions, community and AI.**

[Open dashboard](https://thanxie-dev.vercel.app) · [Portfolio](https://thanxie-dev.vercel.app/portfolio.html) · [Bot repository](https://github.com/ThanxieeDev/wanna-cry)

<a href="https://wa.me/263780706629"><img src="public/whatsapp.svg" width="42" height="42" alt="WhatsApp"></a>
&nbsp;&nbsp;
<a href="https://github.com/ThanxieeDev"><img src="public/github.svg" width="42" height="42" alt="GitHub"></a>

</div>

## Features

- Supabase sign-in and account settings
- WhatsApp session pairing and session controls
- Workspace member invitations and role management
- VIP passcode generation and revocation
- Workspace activity history and integration health checks

## Stack

React · Vite · Supabase Auth · WANNA-CRY Bot API · Vercel

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment

Set these in Vercel:

- `VITE_SUPABASE_URL` — Supabase project URL.
- `VITE_SUPABASE_ANON_KEY` — Supabase publishable/anon key.
- `VITE_API_BASE_URL` — Render bot API URL.

Only the public Supabase key belongs in the browser. Keep service-role keys, WhatsApp credentials and provider secrets on the server.

## Database setup

Apply `supabase/migrations/20270101_dashboard_admin_features.sql` from the bot repository in the Supabase SQL Editor to enable the workspace activity timeline. The workspace and workspace-member tables must already exist. Owner-only dashboard actions also require the owner's Supabase Auth UUID in `OWNER_AUTH_USER_IDS` on Render.

## Portfolio

Visit the [THANXIEE DEV portfolio](https://thanxie-dev.vercel.app/portfolio.html).

## Live connection

- Dashboard: [thanxie-dev.vercel.app](https://thanxie-dev.vercel.app)
- Bot API: [wanna-cry.onrender.com](https://wanna-cry.onrender.com)
- Bot source: [ThanxieeDev/wanna-cry](https://github.com/ThanxieeDev/wanna-cry)
