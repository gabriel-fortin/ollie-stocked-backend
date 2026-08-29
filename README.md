# Stocked — example app

A tiny real-time inventory tracker demonstrating a full stack:

| Layer            | Tech                                   |
| ---------------- | -------------------------------------- |
| Package manager  | Yarn (classic v1)                      |
| Build tool / dev | Vite 6                                 |
| Language         | TypeScript                            |
| Backend / DB     | Convex (reactive queries + mutations)  |
| Styling          | Tailwind CSS v4 (`@tailwindcss/vite`)  |
| Components       | daisyUI v5                             |

Add items, bump quantities up and down, and watch every open tab update live —
that reactivity is Convex `useQuery` subscriptions, no extra code.

## Project layout

```
convex/
  schema.ts        table definitions + indexes
  items.ts         list (query), add / adjustQuantity / remove (mutations)
  _generated/      created by `convex dev` — typed api + data model
src/
  main.tsx         ConvexProvider + ConvexReactClient setup
  App.tsx          UI: useQuery / useMutation against api.items.*
  index.css        Tailwind entry + daisyUI plugin config
```

## Setup

```bash
yarn install
```

### 1. Start Convex (creates `.env.local` with `VITE_CONVEX_URL`)

```bash
yarn dev:backend      # runs `convex dev` (local backend on port 3217)
```

The first run prompts you to sign in (or pick an anonymous local deployment),
then provisions the deployment, writes `.env.local`, and generates
`convex/_generated/`. Leave it running — it pushes `convex/*.ts` on save.

### 2. Start the frontend

```bash
yarn dev:frontend     # Vite on http://localhost:5177
```

### Or both at once

```bash
yarn dev              # runs dev:backend and dev:frontend in parallel
```

## Notes

- `convex/_generated/` is produced by `convex dev` (committed, per Convex
  convention, so CI type-checks without a deployment). TypeScript errors on
  `../convex/_generated/api` before the first run are expected.
- daisyUI themes are configured in `src/index.css` (`business` default,
  `corporate` for light mode). Change `data-theme` on `<html>` in `index.html`
  to try [others](https://daisyui.com/docs/themes/).
- Build for production with `yarn build` (runs `convex deploy` separately).
