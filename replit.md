# Funerária Jardins

Sistema de gestão funerária full-stack com painel administrativo e app PWA para associados.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API server (port 8080)
- `pnpm --filter @workspace/funeraria-jardins run dev` — Frontend (port 18726)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- Frontend: React + Vite + TailwindCSS + shadcn/ui + wouter
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all contracts)
- `lib/db/src/schema/associados.ts` — DB schema: associados, dependentes, lancamentos_financeiros
- `artifacts/api-server/src/routes/associados.ts` — All API route handlers
- `artifacts/funeraria-jardins/src/` — React frontend
  - `pages/admin/` — Admin panel pages
  - `pages/client/` — Client PWA pages
  - `components/admin/` — Admin UI components
  - `components/client/` — Client UI components
- `artifacts/funeraria-jardins/public/manifest.json` — PWA manifest
- `artifacts/funeraria-jardins/public/sw.js` — Service Worker

## Architecture decisions

- Dois grandes módulos isolados por prefixo de rota: `/admin` (backoffice) e `/client` (PWA)
- Campo `peso` dos dependentes nunca exposto na área `/client` — omitido no endpoint `/cliente/:cpf`
- Login do app cliente via CPF (sem senha) — dados salvos no localStorage
- PIX Copia e Cola gerado dinamicamente conforme plano (R$30/40/50/100) com CNPJ 66585418000116
- PWA com Service Worker: cache-first para assets, network-first para navegação, network-only para `/api/*`

## Product

- **Painel Admin** (`/admin`): Dashboard com estatísticas, gestão completa de associados (CRUD), dependentes com campo peso para logística interna, histórico financeiro, lista de inadimplentes
- **App do Associado PWA** (`/client`): Login por CPF, aba Financeiro (status, QR Code PIX, histórico), aba Meu Plano (benefícios dos 4 planos + dependentes sem peso), aba Suporte (contatos de emergência)

## User preferences

- Toda UI em Português do Brasil (pt-BR)
- Strings estáticas em `<select>` e `<option>` para evitar quebra por plugins de tradução
- Campo "Peso" dos dependentes: apenas para uso interno admin, nunca exibir ao associado
- Identidade visual: Creme #F5F0E8, Verde Floresta #1B4332, Dourado #B8960C

## Gotchas

- O CPF no banco é armazenado sem máscara (apenas números). O endpoint `/cliente/:cpf` limpa o CPF antes de buscar.
- Dependentes limitados a 6 por associado (validação no backend).
- Após alterar o OpenAPI spec, sempre rodar `pnpm --filter @workspace/api-spec run codegen`.

## Pointers

- Planos: BRONZE (R$30), PRATA (R$40), OURO (R$50), DIAMANTE (R$100)
- Chave PIX CNPJ: 66585418000116
- 10 associados de teste no seed com CPFs: 12345678901, 23456789012, 34567890123, 45678901234, 56789012345, 67890123456, 78901234567, 89012345678, 90123456789, 01234567890
