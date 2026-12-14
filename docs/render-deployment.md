# Deploy Mindway API on Render

The Git repository root is `api/` in the local MINDWAY workspace. In the standalone
GitHub repository, `Dockerfile`, `render.yaml`, and `package.json` are at the root.

## Service settings

Create a Blueprint from `mindway-code/mindway-api` using `render.yaml`, or apply
these settings to the web service you already created:

- Runtime: Docker. Branch: `main`. Root directory: leave empty.
- Dockerfile path: `./Dockerfile`. Docker context: `.`.
- Docker command: leave empty (use the image's CMD).
- Auto-deploy: **After CI Checks Pass**.
- Health check: `/api/health`.
- Set the variables below in Render. Do not upload `.env.prod`.

Render supplies PORT; the server binds it on `0.0.0.0`. Docker EXPOSE 3333 does not
override Render's PORT. Startup runs committed Prisma migrations, then starts Node.
Migration failures prevent startup. This supports free services without requiring
a paid pre-deploy command. Run one instance for this configuration.

## Required environment

| Variable | Value |
| --- | --- |
| APP_ENV | `prod` |
| NODE_ENV | `production` |
| TRUST_PROXY_HOPS | `1`, for Render's single trusted reverse proxy |
| DATABASE_URL | Supabase PostgreSQL runtime connection string; use the session pooler or the transaction pooler with `pgbouncer=true` |
| DIRECT_URL | Supabase direct connection, or session-pooler connection reachable by Render, for migrations; avoid the transaction pooler |
| REDIS_URL | Reachable Redis connection URL, with TLS (`rediss://`) when required by the provider |
| CORS_ORIGIN | Exact frontend origin, e.g. `https://your-app.example.com`; comma-separated for multiple origins |
| JWT_ACCESS_SECRET | Independent random secret, at least 20 characters |
| JWT_REFRESH_SECRET | Another independent random secret, at least 20 characters |
| COOKIE_SECURE | `true` |
| COOKIE_SAMESITE | `none` |
| MFA_ISSUER | `MINDWAY` |
| MFA_TOTP_ENCRYPTION_KEY | Base64-encoded **32 random bytes** |
| MFA_TOTP_ENCRYPTION_KEY_VERSION | `1` |
| MFA_RECOVERY_CODE_PEPPER | Independent random secret, at least 32 characters |

Generate the MFA encryption key locally with
`node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.
Keep this key stable across deploys so existing MFA enrollments remain decryptable.
Leave COOKIE_DOMAIN unset for a host-only cookie. Configure optional Gmail/Google
settings only when using those features; see `.env.prod.example`.

The application currently requires a Supabase host for its production runtime DB.
The Blueprint provisions no database or Redis service; supply existing endpoints.

## CI and deployment

Pull requests and pushes to main/develop run type checks, the full Jest suite,
the application build, a production Docker image build, and repository tests against
isolated PostgreSQL with committed migrations. Render deploys the linked main branch
after those checks pass. CI needs no production database credentials or deploy hook.

This replaces the previous GHCR/deploy-hook job. That job required GitHub production
secrets and sent a generic JSON payload that did not select a Render image/commit.
Disable any old deploy-hook automation to avoid duplicate deployments.

For the first deploy, verify all required variables and use Render's manual deploy
if necessary. Confirm `/api/health`, authentication, database writes, and MFA with
your actual frontend origin. A passing image build does not verify provider
credentials, network access, or an existing production database's migration history.
