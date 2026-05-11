# Security Status

## Known CVE — Next.js 14

`npm audit --omit=dev` reports **1 high** CVE in `next`. The fix requires upgrading to Next.js 15 or 16, which is a breaking change we have deferred.

### Affected advisories

| Advisory | Applies to our app? | Mitigation |
|---|---|---|
| [GHSA-9g9p-9gw9-jx7f](https://github.com/advisories/GHSA-9g9p-9gw9-jx7f) — Image Optimizer DoS via remotePatterns | ❌ Mitigated | We use an explicit allowlist in [next.config.mjs](next.config.mjs) — no wildcard hostnames |
| [GHSA-h25m-26qc-wcjf](https://github.com/advisories/GHSA-h25m-26qc-wcjf) — RSC request deserialization DoS | ⚠️ Partial | Vercel's managed runtime is already patched. Self-hosted deployments should upgrade to Next 15+. |
| [GHSA-ggv3-7p47-pfv8](https://github.com/advisories/GHSA-ggv3-7p47-pfv8) — HTTP smuggling in rewrites | ❌ Mitigated | We use no `rewrites` in [next.config.mjs](next.config.mjs) |
| [GHSA-3x4c-7xq6-9pq8](https://github.com/advisories/GHSA-3x4c-7xq6-9pq8) — Unbounded next/image disk cache | ⚠️ Partial | Vercel caps image cache automatically. Self-hosted should monitor disk usage. |
| [GHSA-q4gf-8mx6-v5v3](https://github.com/advisories/GHSA-q4gf-8mx6-v5v3) — Server Components DoS | ⚠️ Partial | Rate limiting in place on all API routes. |

### Remediation Plan

1. **Deploy target:** Vercel (recommended) — patched runtime mitigates most CVEs
2. **Upgrade window:** Q3 2026 — migrate to Next.js 15 (or current LTS)
3. **Monitoring:** Run `npm audit --omit=dev` in CI weekly; fail build on new CRITICAL issues

### Why not upgrade now?

Next.js 15/16 introduces:
- React Server Components async API changes (breaking)
- Turbopack default (webpack → turbopack migration)
- Changed caching defaults

Stability outweighs the residual risk given the mitigations above.

---

## Security Headers

Enforced in [next.config.mjs](next.config.mjs):

- `X-Frame-Options: SAMEORIGIN` — prevents clickjacking
- `X-Content-Type-Options: nosniff` — prevents MIME sniffing
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## Authentication & Authorization

- **Admin:** Supabase Auth (email + password, JWT sessions, 8h expiry)
- **Session transport:** HttpOnly cookie (SameSite=Strict) + Authorization Bearer header
- **All `/api/admin/*` routes:** `await requireAuth(request)` guard on every HTTP verb
- **Public endpoints (`/api/contact`, `/api/subscribe`):** rate-limited (3-5 req/min per IP)
- **Admin dashboard endpoints:** additional rate limit not yet enforced (add if needed)

## Secrets

- `SUPABASE_SERVICE_ROLE_KEY` — server-only, never sent to client
- `APPSTORE_PRIVATE_KEY` — server-only
- `GOOGLE_PRIVATE_KEY` — server-only
- `RESEND_API_KEY` — server-only
- `test-key` endpoint does NOT expose key IDs, issuer IDs, or private material

---

_Last review: 2026-04-19_
