<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

<!-- Everything above this line is managed by `npx convex ai-files install`. Don't edit it. -->

# Stocked

## Commands

Use **Yarn** (classic v1), never npm — the repo has `yarn.lock` and no `package-lock.json`.

| Command             | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `yarn dev`          | Backend + frontend in parallel                     |
| `yarn lint`         | `tsc -b --noEmit` — run before reporting done      |
| `yarn format`       | Prettier over the repo — run before reporting done |
| `yarn format:check` | Fails if anything is unformatted                   |

## Local ports

| What                    | URL                     | Env var                |
| ----------------------- | ----------------------- | ---------------------- |
| Convex client API       | `http://127.0.0.1:3217` | `VITE_CONVEX_URL`      |
| Convex **HTTP actions** | `http://127.0.0.1:3218` | `VITE_CONVEX_SITE_URL` |
| Vite dev server         | `http://localhost:5177` | —                      |

`convex/http.ts` routes are served from **3218**, not 3217. Verify them with curl:
`curl -s http://127.0.0.1:3218/households`.

## Working with the running backend

`convex dev` is usually already running and pushes `convex/*.ts` on save. Because of that,
`npx convex dev --once` fails with _"A local backend is still running on port 3217"_. To
regenerate `convex/_generated/`, run **`npx convex codegen`** instead. Never kill the
backend to work around this.

## Architecture: HTTP endpoints, not Convex hooks

The frontend talks to the backend over HTTP endpoints wrapped in SWR. Do **not** add
`useQuery` / `useMutation`. (`src/main.tsx` still mounts `ConvexProvider`; nothing uses it.)

Backend rules:

- Every feature exposes routes in `convex/http.ts`. Those routes are the public surface, so
  the functions behind them are `internalQuery` / `internalMutation` — never `query` or
  `mutation`.
- Every response carries CORS headers, and every path needs an `OPTIONS` route: the browser
  origin (5177) differs from the Convex site origin (3218).
- Narrow `await request.json()` from `unknown` and return 400 on bad input.
- Response helpers take **status first**: `jsonResponse(status, body)`, `emptyResponse(status)`.

Frontend rules:

- `src/<feature>/` holds that feature's components and possibly other files with the
  shared types, the SWR key, and the fetch wrappers.
- Export **one** shared SWR key per resource, so a write can `mutate(key)` and refresh the
  reader. That is why the key lives in a shared file instead of inline in each component.
- Components handle all four states explicitly: missing-config, error, loading, empty.

## Style

- Prettier owns formatting (no semicolons, 95 columns) unless specified otherwise. Run `yarn format`.
- For new code, functions chained on convex db context start on a new line each. 
- Names spell out the full noun phrase: `getHouseholdsList` not `fetchHouseholds`,
  `MAX_HOUSEHOLDS_IN_RESULTS` not `MAX_HOUSEHOLDS`.
- Commit subjects are imperative, with an optional type prefix:
  `Add input for adding households`, `Fix: doesn't properly load in dev`,
  `Refactor: group frontend files for household together`.
