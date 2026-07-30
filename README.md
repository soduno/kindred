<div align="center">

# Kindred

**A realtime social platform: posts, reactions, stories, direct messages and notifications that update live, without a page refresh.**

NestJS · Next.js · PostgreSQL · Prisma · Redis · WebSockets

</div>

![Discover feed](docs/screenshots/discover.png)

## What it is

Kindred is a performance-first social network built as a showcase. It starts small (about ten
users) but every hot path is written the way it would be at scale: denormalised counters,
keyset pagination, Redis pub/sub fan-out and stateless API servers. Every interaction that
someone else should see (a reaction, a message, a notification) reaches them over a WebSocket
within milliseconds.

The look is dark, calm and consistent: near-black panels, thin borders and one tomato-red
accent that carries through every hover, active tab, button and avatar ring.

## Features

| Area                    | What you can do                                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Discover feed**       | Following and For you tabs, feed settings (hide replies or reposts, muted words, topics)                                                |
| **Posts and reactions** | Reactions instead of likes (Love, Haha, Fire, Wow, Sad), one per person, with live counts; threaded replies                             |
| **Stories**             | 24-hour stories with text or photo, audience (public, followers, close friends), full-screen viewer                                     |
| **Messages**            | 1:1 inbox with read receipts, typing indicators and unread badges, plus a docked quick chat                                             |
| **Notifications**       | Grouped ("Anna and 12 others reacted"), pushed live, with an unread bell                                                                |
| **Profiles and walls**  | Public by default, optional private account with follow requests; the owner decides who can post on their wall and can require approval |
| **Connections**         | Followers, following, requests, suggestions and close friends                                                                           |
| **Discussions**         | Topic threads and communities                                                                                                           |
| **Marketplace**         | List items for sale with photos and contact the seller by DM                                                                            |
| **Account**             | Sign up, log in, password reset by email, active sessions, privacy and notification settings                                            |

## Screens

|                                                                        |                                                                  |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![Messages](docs/screenshots/messages.png) **Messages**                | ![Profile](docs/screenshots/profile.png) **Profile and wall**    |
| ![Stories](docs/screenshots/stories.png) **Stories**                   | ![Marketplace](docs/screenshots/marketplace.png) **Marketplace** |
| ![Notifications](docs/screenshots/notifications.png) **Notifications** | ![Log in](docs/screenshots/login.png) **Log in**                 |

## How it works

```
Browser ──HTTP──▶ NestJS API (Fastify) ──▶ PostgreSQL (Prisma)
   ▲                    │
   └──── WebSocket ◀────┴── Redis sharded pub/sub ◀── every API instance
```

- **Writes** go through the API into Postgres. Anything someone else should see live is then
  published to Redis, and whichever API instance holds that person's socket pushes it.
- **One socket per browser tab** carries every live event: reaction counts, messages, typing,
  notifications and badge counts. Clients subscribe to the posts on screen and drop them as
  they scroll away; the client reconnects with backoff and refreshes its token by itself.
- **Fast reads:** counts are stored on the row and updated in the same transaction, never
  computed with `COUNT(*)`. Lists use keyset pagination on time-sortable UUIDv7 ids.
- **Auth:** short-lived JWT access tokens in memory, rotating refresh tokens in an httpOnly
  `SameSite=Strict` cookie, with reuse detection that revokes the whole session chain.

| Path                 | What                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `apps/api`           | NestJS 11 on the Fastify adapter: REST API and the `/ws` WebSocket gateway, one module per domain |
| `apps/frontend`      | Next.js 16 (App Router, React 19), TanStack Query, Tailwind 4 + SCSS                              |
| `packages/contracts` | Zod schemas, DTOs and realtime event types shared by API and frontend                             |
| `packages/db`        | Prisma 7 schema, migrations and generated client                                                  |

pnpm workspaces + Turborepo · Biome for lint and format · Vitest end-to-end tests against real
Postgres and Redis.

## Run it locally

Requires Node 24, pnpm 10 (`corepack enable`) and Docker Desktop.

**One-time setup**

1. Copy the settings files and set `JWT_SECRET` in `.env` to at least 32 random characters:

   ```powershell
   Copy-Item .env.example .env
   Copy-Item apps\frontend\.env.example apps\frontend\.env.local
   ```

2. Point the local hostnames at your machine. In an **administrator** PowerShell:

   ```powershell
   Add-Content "$env:SystemRoot\System32\drivers\etc\hosts" "`r`n127.0.0.1 kindred.local`r`n127.0.0.1 api.kindred.local"
   ```

   (macOS/Linux: add the same two lines to `/etc/hosts`.)

3. Install and create the database:

   ```powershell
   pnpm install
   pnpm infra:up
   pnpm db:deploy
   ```

**Every day**

```powershell
pnpm infra:up   # Postgres, Redis and the Caddy proxy in Docker
pnpm dev        # API and frontend with hot reload
```

Open **http://kindred.local**. The API is at http://api.kindred.local.

|                 | URL                      | Port on the machine |
| --------------- | ------------------------ | ------------------- |
| Frontend        | http://kindred.local     | 30002               |
| API + WebSocket | http://api.kindred.local | 40002               |
| Postgres        | `localhost:5432`         | 5432                |
| Redis           | `localhost:6379`         | 6379                |

The Caddy proxy (`infra/Caddyfile`) listens on port 80, so nothing else may hold it. The apps
run on 30002 and 40002 so they don't clash with other projects on the usual 3000 and 4000.

## Commands

| Command                             | Does                                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| `pnpm dev`                          | API and frontend in watch mode                                                          |
| `pnpm infra:up` / `pnpm infra:down` | Start / stop Postgres, Redis and the proxy                                              |
| `pnpm db:migrate`                   | Create and apply a migration after editing `packages/db/prisma/schema.prisma`           |
| `pnpm db:deploy`                    | Apply existing migrations                                                               |
| `pnpm db:seed`                      | Fill the database with the test users and their content (see [Test users](#test-users)) |
| `pnpm lint` / `pnpm format`         | Biome check / fix                                                                       |
| `pnpm typecheck`                    | TypeScript across every package                                                         |
| `pnpm test`                         | API end-to-end tests                                                                    |
| `pnpm build`                        | Production builds                                                                       |

## Contributing

Before you push: `pnpm lint && pnpm typecheck && pnpm test`.

## Test users

The local database has ten users. Every one of them has the password `1234`, and you can log in
with either the username or the email. This is for development only: sign-up asks for at least 8
characters, so `1234` can never end up on a real account.

| Username     | Email                    | Name                |
| ------------ | ------------------------ | ------------------- |
| `simon`      | mail@simonduun.com       | Simon Duun Andersen |
| `maja_holm`  | maja_holm@kindred.local  | Maja Holm           |
| `jonas_bk`   | jonas_bk@kindred.local   | Jonas Bech          |
| `freja_lind` | freja_lind@kindred.local | Freja Lind          |
| `oskar_n`    | oskar_n@kindred.local    | Oskar Nielsen       |
| `ida_sk`     | ida_sk@kindred.local     | Ida Skov            |
| `emil_dahl`  | emil_dahl@kindred.local  | Emil Dahl           |
| `sofie_r`    | sofie_r@kindred.local    | Sofie Rasmussen     |
| `lucas_vang` | lucas_vang@kindred.local | Lucas Vang          |
| `clara_moe`  | clara_moe@kindred.local  | Clara Moe           |

`simon` is the real account. The other nine come from the seed (`pnpm db:seed`, in
`packages/db/src/seed/`), which gives everyone posts, replies, reactions, follows, follow requests,
conversations (with a few Love and Dislike reactions), notifications, stories, discussions,
community memberships and marketplace listings. All of it lives in Postgres; the frontend has no
mock data.

Running the seed again deletes the nine seeded users (every `@kindred.local` address) with
everything they made, creates them afresh around whichever real accounts exist, and recounts every
counter. `kindred.local` is a local-only domain, so no email ever goes out to them.

## Production

`compose.prod.yml` runs Postgres, Redis, the migrations, the API and the frontend in Docker, from
one image built by the `Dockerfile`. The frontend is published on `127.0.0.1:3103` and the API on
`127.0.0.1:3104`, for a reverse proxy on the host to serve over HTTPS. The API can live under a
path such as `/api` on the frontend's host: strip the prefix in the proxy and rewrite the refresh
cookie's `Path=/auth` to `Path=/api/auth`.

```sh
cp .env.production.example .env.production   # fill in the secrets, WEB_ORIGIN and MEDIA_PUBLIC_URL
echo "KINDRED_API_URL=https://kindred.example.com/api" > .env   # baked into the frontend build
docker compose -f compose.prod.yml up -d --build
```

### GitHub Actions

[Deploy](.github/workflows/deploy.yml) runs on pushes to `main` and manual runs on `main`.
It connects to `administrator@ssh.duun.me` through Cloudflare Access. A dedicated SSH key can
only run [the deploy script](scripts/deploy.sh). The server fast-forwards its clean checkout
to the latest main, builds the Docker image, runs migrations before the API starts and checks
`/health/ready` (Postgres and Redis) and the frontend homepage.

Set these [Actions secrets](https://github.com/soduno/kindred/settings/secrets/actions) in Kindred.

- `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` for the Cloudflare Access SSH service token.
- `DEPLOY_KNOWN_HOSTS` containing the verified host key line for `ssh.duun.me`.
- `DEPLOY_SSH_KEY` containing a dedicated Kindred private key. Add the public key to
  `~administrator/.ssh/authorized_keys` with the following prefix.

```text
restrict,command="/usr/bin/bash /srv/apps/kindred-some/scripts/deploy.sh"
```

For the first deployment, check out `main` including the script at `/srv/apps/kindred-some`
and configure the two environment files above. The server account needs Git access to origin,
Docker Compose, flock and curl. To deploy manually, run `bash /srv/apps/kindred-some/scripts/deploy.sh`.

Uploads persist in the `media` volume. **With `DEMO_LOGIN=true`, recreating the demo-reset
container resets all accounts and uploads immediately**, in addition to the hourly reset.
