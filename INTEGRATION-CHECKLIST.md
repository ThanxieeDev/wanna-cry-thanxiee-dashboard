# Production completion checklist

The dashboard frontend can be developed and previewed independently. The following items require the owner's project credentials or backend contract and must be tested before calling the service production-ready.

- [ ] Add the Supabase project URL and public anon/publishable key to the deployment environment.
- [ ] Apply `supabase/migrations/001_dashboard_core.sql` and test RLS with owner, admin, moderator and member accounts.
- [ ] Define workspace bootstrap and invitation flows, including safe role assignment.
- [ ] Connect inbox/group list, message send/read/edit, unread counts and realtime subscriptions to Supabase.
- [ ] Configure a private storage bucket and policies for permitted message attachments and profile images.
- [ ] Implement authenticated server endpoints for AI requests, rate limits, abuse controls and provider secrets.
- [ ] Connect session listing, QR generation, OTP requests, logout and session status to the existing bot service API.
- [ ] Implement members, VIP management and activity-log endpoints with server-side role checks.
- [ ] Wire notification preferences to actual notification delivery and read state.
- [ ] Add server-side audit writes for security-sensitive operations.
- [ ] Configure production environment variables, HTTPS, allowed origins, rate limits and deployment health checks.
- [ ] Run end-to-end tests for desktop/mobile, auth expiry, access denial, realtime reconnects, failed requests and empty states.
- [ ] Run `npm install` and `npm run build` in the deployment environment and resolve any build/runtime errors.

Do not expose Supabase service-role keys, AI provider keys, WhatsApp session credentials or encryption secrets in frontend environment variables.
