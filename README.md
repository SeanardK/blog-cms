# Margin: blog CMS

A small publication where authors write, editors publish, and readers get server rendered pages.

## Features

- Drafts in Markdown with a preview that matches the published page
- Review workflow: send for review, return with a note, publish, unpublish
- Sections and tags
- Public article list, article, section, and tag pages rendered on the server
- Canonical addresses, Open Graph tags, structured data, sitemap, and robots file
- Sign in through Keycloak for the writing area

## Tech stack

| Layer | Choice |
|---|---|
| Web | TanStack Start, React, TypeScript, TanStack Query, Tailwind CSS |
| API | Django, Django REST Framework |
| Database | PostgreSQL |
| Auth | Keycloak, authorization code with PKCE |
| Tests | pytest, Vitest with Testing Library, Storybook |

## Layout

```
be/features        identity, taxonomy, posts, editorial
be/shared          config, http, keycloak
fe/src/features    auth, posts, taxonomy, editorial
fe/src/routes      public pages, studio, sitemap, robots
fe/server          production web server
keycloak           realm used by the local stack
```

## Roles

| Action | author | editor |
|---|---|---|
| Write drafts and send them for review | own | all |
| Return with a note, publish, unpublish | no | yes |
| Change a post that has left draft | no | yes |
| Delete | own, if never published | all |
| Manage sections and tags | no | yes |

`author` and `editor` are client roles of the client `blog-web`. A signed in account without one of them can read the site and nothing more. The API checks every role and owner itself. A post keeps its address after the first publish.

## Run everything locally

You need Docker.

```
cp .env.example .env
docker compose up -d --build
```

Replace `POSTGRES_PASSWORD`, `DJANGO_SECRET_KEY`, and `KEYCLOAK_ADMIN_PASSWORD` in `.env` for anything but a local try. Use letters and digits in the database password, since it goes into a connection URL.

| What | Address |
|---|---|
| Site | http://localhost:4500 |
| Writing area | http://localhost:4500/studio |
| API | http://localhost:3500/api |
| Keycloak | http://localhost:8380 |

With `RUN_SEED=true` there are demo articles and three accounts for local use only, all with the password `password`:

| Account | Role |
|---|---|
| `demo-ana` | editor |
| `demo-budi` | author |
| `demo-citra` | none |

The realm is imported when the Keycloak container is first created.

## Sign in with Google

1. In Google Cloud, create an OAuth client of type web application.
2. Add the redirect URI `<Keycloak address>/realms/seanard-portfolio/broker/google/endpoint`.
3. For the local stack, set `GOOGLE_ENABLED=true`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` in `.env`, then run `docker compose up -d --force-recreate keycloak`.
4. For your own Keycloak, add Google under Identity providers with the same values.

Signing in with Google does not grant a writing role. An administrator assigns one.

## Use your own Keycloak and PostgreSQL

```
cp .env.external.example .env.external
docker compose -f docker-compose.external.yml --env-file .env.external up -d --build
```

`.env.external` is ignored by git.

### Keycloak

In the existing realm `seanard-portfolio`:

1. Create the client `blog-web`: client authentication off, standard flow on, direct access grants off, PKCE method `S256`.
2. Set valid redirect URIs to `<site address>/*`, web origins to `<site address>`, and valid post logout redirect URIs to `+`.
3. Add an audience mapper to that client with the custom audience `blog-api`, included in the access token.
4. Create the client roles `author` and `editor` on `blog-web` and give them to the people who should write or publish. Existing accounts keep working.

`KEYCLOAK_URL` is the address people's browsers use, without a trailing slash. If the API cannot reach Keycloak at that address, set `KEYCLOAK_JWKS_URL` to the realm's certificate URL as seen from the container.

### Database

1. Create an empty database and a user that owns it, and put the address in `DATABASE_URL`.
2. Back up the server, then start once with `RUN_MIGRATIONS=true`.
3. Leave `RUN_SEED=false`. Turning it on adds demo articles, only when there are no posts yet.

Both switches default to `false`, and an empty database stays empty until you turn them on. The site shows an error page until the tables exist.

### Reverse proxy

Serve the site over HTTPS and set `APP_URL` to the public address, since canonical links and the sitemap are built from it. Set `TRUST_PROXY` to the number of proxies in front of the API, counting the web server.

## Development

Start Keycloak and a database, then run both applications from source. The commands read the root `.env` created above.

```
docker compose up -d keycloak
docker run -d --name blog-dev-db -p 127.0.0.1:5432:5432 -e POSTGRES_USER=blog -e POSTGRES_PASSWORD=fake-password -e POSTGRES_DB=blog postgres:17-alpine
```

The API needs Python 3.12. Load `be/.env.example` into your shell with your own values, then:

```
cd be
python -m venv .venv
.venv/Scripts/pip install -r requirements-dev.txt
.venv/Scripts/python manage.py migrate
.venv/Scripts/python manage.py runserver 3500
```

On macOS or Linux the folder is `.venv/bin`.

```
cd fe
npm install
npm run dev
```

The site runs on http://localhost:3000 and reads `fe/public/config.json`.

## Tests

The API tests need a disposable PostgreSQL:

```
docker run -d --rm --name p07-test-db -p 5437:5432 -e POSTGRES_USER=blog -e POSTGRES_PASSWORD=blog -e POSTGRES_DB=blog postgres:17-alpine
cd be
.venv/Scripts/python -m pytest
.venv/Scripts/ruff check .
.venv/Scripts/mypy .
```

```
cd fe
npm test
npm run typecheck
npm run lint
npm run build
npm run build-storybook
```

## Known limitations

- No image upload. Covers and images are `https` addresses.
- No scheduled publishing and no reader comments.
- Rate limits are kept in memory, so the API runs as one process.
- Two people editing the same post at once overwrite each other; the last save wins.
- The sections and tags shown in the editor are limited to what exists when it is opened.
- The bundled Keycloak keeps its data inside the container and is meant for local use.
