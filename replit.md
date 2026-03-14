# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains the BenTechs technology help website — a cyberpunk neon-styled blog for fixing computer problems.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend framework**: React + Vite (artifacts/bentechs)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for server)

## BenTechs Website

A cyberpunk neon-themed tech help blog at `/`.

### Features
- Dark theme with electric purple, cyan, and neon pink neon glow effects
- Homepage with hero logo, featured posts, latest tutorials, category navigation
- Blog listing page (`/posts`) with search and category filtering sidebar
- Individual article pages (`/posts/:slug`) with markdown rendering
- Admin panel (`/admin`) to create, edit, and delete posts
- Categories: Windows Fixes, Software Tutorials, System Tweaks, Troubleshooting

### Logo
- Located at `artifacts/bentechs/public/bentechs-logo.png`

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── bentechs/          # BenTechs React+Vite frontend (previewPath: /)
│   └── api-server/        # Express API server (previewPath: /api)
├── lib/
│   ├── api-spec/          # OpenAPI spec + Orval codegen config
│   ├── api-client-react/  # Generated React Query hooks
│   ├── api-zod/           # Generated Zod schemas from OpenAPI
│   └── db/                # Drizzle ORM schema + DB connection
├── scripts/               # Utility scripts
├── pnpm-workspace.yaml    # pnpm workspace
├── tsconfig.base.json     # Shared TS options
├── tsconfig.json          # Root TS project references
└── package.json           # Root package
```

## Database Schema

- `categories` — id, name, slug, description
- `posts` — id, title, slug, excerpt, content, category_id, featured_image, featured, published, created_at, updated_at

## API Endpoints

All endpoints at `/api`:
- `GET /api/posts` — list posts (query: category, search, featured, limit, offset)
- `POST /api/posts` — create post
- `GET /api/posts/:id` — get single post
- `PUT /api/posts/:id` — update post
- `DELETE /api/posts/:id` — delete post
- `GET /api/categories` — list categories with post counts

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- Run codegen: `pnpm --filter @workspace/api-spec run codegen`
- Push DB schema: `pnpm --filter @workspace/db run push`

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
