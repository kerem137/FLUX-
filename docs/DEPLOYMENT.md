# 🚀 FLUX — Dağıtım Rehberi

Bu belge, FLUX'un çeşitli ortamlara nasıl dağıtılacağını açıklar.

---

## Vercel (Önerilen)

FLUX, **Vercel** üzerinde en iyi performansı gösterir.

### Adım 1: Vercel'e Bağlanma

```bash
npx vercel
```

### Adım 2: Ortam Değişkenlerini Ayarlama

Vercel Dashboard → Settings → Environment Variables:

| Değişken | Değer |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase proje URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `DATABASE_URL` | PostgreSQL bağlantı dizesi |
| `GROQ_API_KEY` | Groq AI API anahtarı |

### Adım 3: Dağıtım

```bash
npx vercel --prod
```

---

## Self-Hosted (Docker)

> **Not**: Docker desteği henüz resmi olarak eklenmemiştir. Aşağıdaki talimatlar referans amaçlıdır.

### Dockerfile (Örnek)

```dockerfile
FROM node:20-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Production
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
```

---

## Supabase Kurulumu

### 1. Yeni Proje Oluşturma
- [supabase.com](https://supabase.com) → New Project
- Region: Yakın bir bölge seçin (ör: `eu-central-1`)

### 2. Veritabanı Şemasını Yükleme
SQL Editor'da sırasıyla çalıştırın:
1. `supabase/schema.sql`
2. `supabase/setup.sql`

### 3. Storage
`setup.sql` otomatik olarak `media` bucket'ını oluşturur.

### 4. Authentication
Supabase Dashboard → Authentication → Providers:
- Email/Password: ✅ Etkin

---

## Ortam Gereksinimleri

| Gereksinim | Minimum | Önerilen |
|------------|---------|----------|
| Node.js | 18.x | 20.x+ |
| npm | 8.x | 10.x+ |
| RAM | 512 MB | 1 GB+ |
| Disk | 500 MB | 1 GB+ |
