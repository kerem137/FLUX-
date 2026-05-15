# 🏗️ FLUX — Mimari Dokümantasyon

Bu belge, FLUX'un teknik mimarisini, veri akışını ve bileşen yapısını açıklar.

---

## Genel Mimari

FLUX, **monorepo** yapıda bir Next.js uygulamasıdır. Frontend ve backend tek bir projede birleştirilmiştir.

```mermaid
graph TB
    subgraph Client["🖥️ Client (Next.js App Router)"]
        Pages["Pages (app/)"]
        Components["Components"]
        Hooks["Custom Hooks"]
        Store["Zustand Stores"]
        RQ["React Query Cache"]
    end

    subgraph Server["⚙️ Server (Next.js API)"]
        API["API Routes"]
        Middleware["Auth Middleware"]
    end

    subgraph External["☁️ External Services"]
        Supabase["Supabase (Auth, DB, Storage, Realtime)"]
        Redis["Redis (Cache, Sessions)"]
        Groq["Groq AI (KeroBOT)"]
    end

    Pages --> Components
    Components --> Hooks
    Components --> Store
    Hooks --> RQ
    RQ --> API
    API --> Middleware
    Middleware --> Supabase
    API --> Redis
    API --> Groq
    Supabase -.->|Realtime| Hooks
```

---

## Katman Yapısı

### 1. Presentation Layer (`src/components/`)
- **UI Bileşenleri** (`ui/`): Yeniden kullanılabilir, genel amaçlı bileşenler (Button, Modal, Avatar, vb.)
- **Chat Bileşenleri** (`chat/`): Sohbet özelinde bileşenler (ChatArea, MessageBubble, GroupHeader, vb.)

### 2. State Management (`src/store/`)
- **Zustand** ile global state yönetimi
- 6 ayrı store: Auth, Groups, Messages, OnlineUsers, JoinRequests, UI
- Modüler ve bağımsız state dilimleri

### 3. Data Layer (`src/hooks/` & `src/lib/`)
- **Custom Hooks**: Socket bağlantısı, presence, bildirimler, offline sync
- **React Query**: Sunucu state ve önbellek yönetimi
- **Supabase Clients**: Browser, Server ve Middleware için ayrı istemciler

### 4. API Layer (`src/app/api/`)
- Next.js App Router API routes
- `ai/chat/` — KeroBOT AI sohbet endpoint
- `auth/register/` — Kullanıcı kayıt endpoint

### 5. Infrastructure
- **Supabase**: Kimlik doğrulama, PostgreSQL, Realtime abonelikler, dosya depolama
- **Prisma**: ORM ve veritabanı şema yönetimi
- **Redis**: Önbellek, oturum ve rate limiting (opsiyonel)

---

## Gerçek Zamanlı İletişim

```mermaid
sequenceDiagram
    participant U1 as User A
    participant C1 as Client A
    participant SB as Supabase Realtime
    participant C2 as Client B
    participant U2 as User B

    U1->>C1: Mesaj yazar
    C1->>SB: INSERT message
    SB-->>C1: Realtime event (onINSERT)
    SB-->>C2: Realtime event (onINSERT)
    C2->>U2: Mesaj gösterilir
```

- **Supabase Realtime**: Mesajlar, reaksiyonlar ve grup üyelikleri için yayın
- **Presence**: Kullanıcı çevrimiçi durumu ve yazıyor göstergesi
- **Optimistic Updates**: Kullanıcı mesajı gönderdiğinde anında UI'da gösterilir

---

## Offline Sync

1. Kullanıcı çevrimdışıyken mesajlar **IndexedDB**'ye kaydedilir
2. Bağlantı yeniden kurulduğunda kuyruk otomatik olarak işlenir
3. Mesajlar sunucuya gönderilir ve senkronize edilir

---

## Güvenlik

- **Row Level Security (RLS)**: Tüm Supabase tablolarında aktif
- **Supabase Auth**: JWT tabanlı kimlik doğrulama
- **Middleware**: Route koruması ve yetkilendirme kontrolü
- **Zod Validation**: Giriş verisi doğrulama (istemci ve sunucu)

---

## Klasör Yapısı Felsefesi

```
src/
├── app/           → Next.js App Router sayfaları ve API rotaları
├── components/    → React bileşenleri (UI + Chat)
├── hooks/         → Custom React hooks
├── lib/           → Utility, servis ve konfigürasyon modülleri
├── store/         → Zustand global state
└── types/         → TypeScript tip tanımları
```

**Temel İlkeler:**
- **Separation of Concerns**: Her klasör tek bir sorumluluğa sahip
- **Co-location**: İlgili dosyalar bir arada tutulur
- **Barrel Exports**: `index.ts` dosyaları ile temiz import yolları
