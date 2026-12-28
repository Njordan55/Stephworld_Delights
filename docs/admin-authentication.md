# Administrator authentication · Phase 9.3

## Development scope

Only use stephworld-delights-dev, project qusdzolrzfbudwzenasy. The development authorization migration is already applied. Do not replay the earlier content migration. The hosted Auth project has public signup and anonymous sign-in disabled. Keep them disabled. No permanent invitation was sent.

Open /en/admin, /fr/admin or /de/admin. The login page at /<locale>/admin/login offers invitation acceptance, password recovery and password reset. The storefront remains public. Static mode disables administrator access. The ordinary account and cart controls remain disabled.

## Before inviting anyone

1. Configure [custom SMTP](https://supabase.com/dashboard/project/qusdzolrzfbudwzenasy/auth/smtp) using a verified sender and an approved mail provider. Enter SMTP credentials directly in the dashboard. Never put them in the app, Git or chat.
   - **Success** — Supabase confirms the settings and enables both template editors.
   - **Failure** — Check the sender domain, TLS port and provider credentials. Keep onboarding paused while the template editors are disabled.
2. In [Auth emails](https://supabase.com/dashboard/project/qusdzolrzfbudwzenasy/auth/templates) save the contents of [invite.html](../supabase/templates/invite.html) under Invite user and [recovery.html](../supabase/templates/recovery.html) under Reset password. Suggested subjects are “Stephworld Delights · Invitation · Einladung” and “Stephworld Delights · Password reset · Réinitialisation · Passwort zurücksetzen”. Retain the exact TokenHash placeholder. Give invitees the trusted sign-in address separately.
   - **Success** — Reopen each template and verify the saved body. With approval, test both with an authorized mailbox. Each message should contain a single code. Submit it only on the trusted login page. Reuse must fail.
   - **Failure** — If a default link arrives, check the selected project, template and SMTP status. If no email arrives, check Auth logs, sender verification, spam and provider limits. The recovery form deliberately gives the same response for unknown addresses. Never forward a code or paste it into logs.
3. For local work, use Node 24 in application/web. Set the five development variables from .env.example in ignored .env.local, using the development publishable key and CONTENT_SOURCE=supabase. Run npm run dev. Use localhost for local HTTP testing.
   - **Success** — /en/products loads anonymously, /en/admin redirects to login and /api/admin/session returns 401 before login.
   - **Failure** — Check the project pin, exact origin, branch and environment mode. Restart after changing variables. Do not bypass the pin or enable public signup.

## Permanent provisioning

1. Obtain approval for the individual, email address and role. Verify the address out of band. Use [Auth users](https://supabase.com/dashboard/project/qusdzolrzfbudwzenasy/auth/users) to invite the designated owner first. For an existing verified identity, confirm its UUID instead of creating a duplicate. Repeat for each approved administrator. Do not use shared accounts.
2. Before the recipient redeems the code, use a trusted development SQL session to run [provision-admin.sql](../supabase/operators/provision-admin.sql) with that Auth UUID, address and exactly owner or admin. Keep actual values outside Git. Only a trusted database operator can grant roles. Both roles can enter the landing page. Neither role can assign privileges through the application or the REST API.
3. Choose Accept invitation, paste the code and enter a new password twice. Use at least 12 characters and at most 72 UTF-8 bytes. Sign in separately, verify the expected role and sign out. Confirm the session endpoint now returns 401. For recovery, choose Forgot password, then Reset password with the new code.
   - **Success** — The landing page displays the intended role. Login with an old password fails after recovery.
   - **Failure** — A missing match or uniqueness error requires checking the UUID, email and existing profile. Never overwrite an existing grant to resolve an error. If a code was already consumed, verify the identity and profile before requesting a fresh recovery code. A disabled or missing profile must remain denied.
4. To revoke access, verify the target and ensure another authorized owner remains. As the trusted operator, set active=false for that exact UUID in public.admin_profiles and invalidate the user's Auth sessions through an authorized Auth administration workflow. Do not remove catalog rows or media.
   - **Success** — The next protected request fails even with a previously valid cookie. Confirm session invalidation before considering reactivation.
   - **Failure** — Keep the profile disabled, verify the project and user, and check applied RLS policies and Auth sessions. Pause administrator access if a disabled user can read protected data.

## Security model

The application uses a password grant and server-side verification of invitation and recovery token hashes. Password setup requires a confirmed identity and active profile. It ends the setup session and requires login. The application stores only the access token in a host-only HTTP-only SameSite=Lax cookie. Production uses Secure and the __Host- prefix. The cookie expires at the earlier of the grant lifetime and one hour. No refresh token is retained. Expiry requires another login. Logout revokes the current Supabase session and clears the local cookie. A local-only warning means remote revocation was unavailable. Invalidate the affected session through Auth if this occurs.

Keep protected pages in the (protected) route group. Call requireAdmin in each page and independently authorize each action and API handler. Do not rely on a previously rendered layout. The profile policy checks the user and current Auth session. Existing catalog and Storage editor policies depend on that profile. A session that has expired or been removed loses access. User metadata cannot establish a role. Public snapshots always use the publishable key alone.

## Vercel and validation

- Configure only the development Vercel project. Set the five catalog variables at build and runtime for Preview scoped to the current approved development branch (feature/admin-layout for Phase 9.4). Keep develop in its existing development Production scope. Use Node 24, application/web as root and HTTPS on the actual preview hostname. Never supply an operator key. No OAuth callback or redirect allowlist entry is required for the code forms.
- **Success** — After an approved deployment, test an approved account on all three locales, sign out, reload a protected URL and verify HTTP 401 on /api/admin/session. Confirm product pages still work without cookies.
- **Failure** — For a 403, verify the HTTPS origin and Host match. For an unavailable login, verify branch, project and Supabase mode. For missing cookies, check HTTPS and cookie attributes. Do not relax origin checks or enable broad preview secrets.
- In application/web run npm run lint, npm run check:i18n, npm run check:supabase, node scripts/check-content.mjs, npx tsc --noEmit --incremental false and npm run build -- --webpack. Against the running app use node scripts/check-admin.mjs 3000 and node scripts/check-routes.mjs 3000. The anonymous tests require no operator file.
- For an explicitly approved disposable live run, start a trusted production build at 127.0.0.1:4193. Run node --env-file=.env.local scripts/check-auth-live.mjs /absolute/path/to/new-owner-only-key-file. Use a fresh mode-600 development operator file outside the repository. Review and run only the displayed fixture SQL in the scoped project. Enter done only after each returns the expected row. The test generates codes without sending mail. Verify cleanup of the exact fixture account and profile, including after interruptions. Revoke the temporary key immediately afterward.

## Evidence and limits · 2026-12-28

The live tests covered invitation, one-time replay denial, valid and invalid passwords, logout and denied cookie replay, recovery, password rotation, live owner-to-admin change, denied self-promotion and deactivation. The SQL rollback suite covered an expired owner session. The provisioning procedure was rehearsed and rolled back. Cleanup left zero test users or profiles, seven products and six public files. The Supabase security advisor had no findings.

The clean static build used the committed lockfile. A production build with Vercel Preview variables ran locally against the development project. All 12 localized forms and 21 public product and inquiry paths passed. A real Vercel deployment, SMTP delivery and permanent onboarding remain unverified. The earlier lockfile had two moderate production advisories in Next.js and semver. The reviewed lockfile resolves them. A clean Node 24 install, full npm audit and production build passed with zero reported vulnerabilities.
