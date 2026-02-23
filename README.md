# Vapt Market MVP (Marketplace estilo Mercado Livre)

MVP full-stack em **Next.js App Router + TypeScript** com foco em lojas, catálogo, carrinho, pedidos, pagamento stub, ledger de comissão, reviews, reputação, painel seller e admin.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS + componentes no padrão shadcn/ui (`components.json` + `src/components/ui`)
- PostgreSQL + Prisma
- Zod para validação
- Auth.js (NextAuth) com Credentials + roles (`BUYER`, `SELLER`, `ADMIN`)
- Seed de dados
- ESLint + Prettier
- Vitest (testes unitários de regras)

## 1) Como rodar
1. Instale dependências:
   ```bash
   npm install
   ```
2. Suba o Postgres:
   ```bash
   docker compose up -d
   ```
3. Configure ambiente:
   ```bash
   copy .env.example .env
   ```
4. Rode migration:
   ```bash
   npx prisma migrate dev --name init
   ```
5. Rode seed:
   ```bash
   npx prisma db seed
   ```
6. Rode app:
   ```bash
   npm run dev
   ```

## 2) Variáveis de ambiente
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/vapt_marketplace?schema=public"
NEXTAUTH_SECRET="change-this-secret"
NEXTAUTH_URL="http://localhost:3000"
```

## 3) Usuários seed (senha: `123456`)
- Admin: `admin@vapt.local`
- Sellers: `seller1@vapt.local`, `seller2@vapt.local`, `seller3@vapt.local`
- Buyers: `buyer1@vapt.local` ... `buyer10@vapt.local`

## 4) Rotas principais
- Público: `/`, `/search`, `/c/[slug]`, `/p/[slug]`, `/store/[slug]`
- Compra: `/cart`, `/checkout`, `/account/orders`
- Seller: `/seller`
- Admin: `/admin`

## 5) O que é STUB no MVP
- Pagamentos (`/api/payments/confirm`): confirmação simulada (marca `Payment=PAID` e `Order=PAID`).
- Gateway fee / hold no ledger: criado como placeholder com valor 0.
- Antifraude: não implementado (somente ponto de extensão).
- Logística/frete/split real PSP: não implementado (fluxo preparado para integrar).

## 6) Testes
```bash
npm run test
```
Inclui regras unitárias para:
- cálculo de comissão
- cálculo de saldo ledger
- cálculo de score seller

## 7) Arquitetura por domínio
```
src/modules/<module>/
  domain/
  application/
  infra/
  web/
```
Módulos: `auth`, `stores`, `catalog`, `cart`, `orders`, `payments`, `ledger`, `reviews`.

## 8) Próximos passos sugeridos
- Integrar PSP real por webhook (PIX/cartão/paypal)
- Job de liquidação com janela de hold real
- Busca full-text com Meilisearch/Elastic
- Antifraude, chargeback e KYC seller
- Painel admin com métricas e moderação avançada
