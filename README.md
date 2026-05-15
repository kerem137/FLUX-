<div align="center">

# ⚡ FLUX

### Real-Time Group Chat Platform

A production-grade, real-time group messaging application built with modern web technologies.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ecf8e?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

[Features](#-features) · [Tech Stack](#️-tech-stack) · [Getting Started](#-getting-started) · [Architecture](#-architecture) · [KeroBOT](#-kerobot-ai-assistant) · [Contributing](#-contributing)

---

</div>

## 📖 About

**FLUX** is a feature-rich, real-time group chat application designed for seamless communication. Built with **Next.js 16**, **Supabase**, and **Prisma**, it offers WebSocket-powered instant messaging, an AI assistant (KeroBOT), media sharing, offline synchronization, and comprehensive group management — all secured with Row Level Security.

> **Türkçe**: Modern web teknolojileriyle geliştirilmiş, üretim seviyesinde gerçek zamanlı grup sohbet uygulaması. WebSocket tabanlı anlık mesajlaşma, AI asistan, medya paylaşımı, çevrimdışı senkronizasyon ve kapsamlı grup yönetimi sunar.

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 💬 Core Messaging
- ⚡ **Real-time messaging** via Supabase Realtime (<50ms latency)
- 💬 **Rich messaging** — reply, edit, delete, forward
- 😄 **Emoji reactions** on any message
- 🔍 **Full-text search** across message history
- 📎 **Media sharing** — images, videos, files (drag & drop)

</td>
<td width="50%">

### 👥 Group Management
- 🏷️ **Create & manage** groups with invite codes
- 👑 **Role system** — Admin, Moderator, Member
- 🎨 **Customizable themes** per group
- 🔔 **Real-time notifications**
- 🛡️ **Join request** approval system

</td>
</tr>
<tr>
<td width="50%">

### 🤖 AI & Intelligence
- 🧠 **KeroBOT** — Built-in AI assistant (Groq LLaMA 3.3 70B)
- 💡 **Context-aware** responses with conversation memory
- 🗣️ **Natural language** support (Turkish & English)

</td>
<td width="50%">

### 🔧 Advanced Features
- 📴 **Offline mode** — IndexedDB queue & auto-sync
- 🟢 **Presence tracking** & typing indicators
- 📱 **Responsive design** — mobile & desktop
- 🔐 **Row Level Security** — full data isolation
- ⚙️ **User preferences** — notifications, theme, privacy

</td>
</tr>
</table>

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| [Next.js 16](https://nextjs.org/) | React framework (App Router) |
| [TypeScript 5](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first styling |
| [Framer Motion](https://www.framer.com/motion/) | Animations & transitions |
| [Zustand](https://zustand.docs.pmnd.rs/) | Lightweight global state management |
| [TanStack React Query](https://tanstack.com/query) | Server state & caching |
| [Lucide React](https://lucide.dev/) | Icon library |
| [Zod](https://zod.dev/) | Schema validation |

### Backend & Infrastructure

| Technology | Purpose |
|------------|---------|
| [Supabase](https://supabase.com/) | Auth, PostgreSQL, Realtime, Storage |
| [Prisma](https://www.prisma.io/) | ORM & database schema management |
| [Redis](https://redis.io/) | Cache, sessions & rate limiting |
| [Groq AI](https://groq.com/) | KeroBOT AI — LLaMA 3.3 70B API |

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version |
|-------------|---------|
| **Node.js** | 18.x or higher |
| **npm** | 8.x or higher |
| [Supabase](https://supabase.com/) account | Free tier works |
| [Groq](https://console.groq.com/) API key | Optional (for KeroBOT) |

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/flux-chat.git
cd flux-chat
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | ✅ |
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `GROQ_API_KEY` | Groq API key (for KeroBOT) | ❌ |
| `REDIS_HOST` | Redis server address | ❌ |
| `JWT_SECRET` | JWT key for socket auth | ❌ |

> ⚠️ **Security**: Never commit `.env.local` to version control. The `.gitignore` is pre-configured to exclude all `.env.*` files except `.env.example`.

### 4. Set Up the Database

Run these SQL files in your Supabase SQL Editor, **in order**:

```sql
-- Step 1: Create schema & RLS policies
-- Run contents of: supabase/schema.sql

-- Step 2: Configure storage & realtime
-- Run contents of: supabase/setup.sql
```

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
flux-chat/
├── docs/                      # Project documentation
│   ├── ARCHITECTURE.md        # Technical architecture guide
│   ├── DATABASE.md            # Database schema documentation
│   └── DEPLOYMENT.md          # Deployment instructions
├── prisma/
│   └── schema.prisma          # Database schema (8 models)
├── public/                    # Static assets
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/
│   │   │   ├── ai/chat/       # KeroBOT AI endpoint
│   │   │   └── auth/register/ # User registration API
│   │   ├── chat/
│   │   │   ├── page.tsx       # Main chat page
│   │   │   ├── admin/         # Group admin panel
│   │   │   └── settings/      # User settings
│   │   ├── login/             # Login page
│   │   ├── register/          # Registration page
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Landing page
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── chat/              # Chat-specific components (13)
│   │   │   ├── ChatArea.tsx
│   │   │   ├── ChatSidebar.tsx
│   │   │   ├── GroupHeader.tsx
│   │   │   ├── GroupSettingsModal.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   ├── MessageSearch.tsx
│   │   │   └── ...
│   │   └── ui/                # Reusable UI components (8)
│   │       ├── Avatar.tsx
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       └── ...
│   ├── hooks/                 # Custom React hooks (7)
│   ├── lib/                   # Utilities & service modules
│   │   ├── supabase/          # Supabase clients (browser, server, middleware)
│   │   ├── providers/         # React context providers
│   │   ├── kerobot.ts         # KeroBOT AI configuration
│   │   ├── themes.ts          # Group theme definitions
│   │   ├── mentions.ts        # @mention parsing
│   │   └── utils.ts           # General utilities
│   ├── store/                 # Zustand state stores
│   │   └── index.ts           # Auth, Groups, Messages, UI, OnlineUsers, JoinRequests
│   └── types/                 # TypeScript type definitions
│       ├── database.ts
│       └── index.ts
├── supabase/
│   ├── schema.sql             # Database schema + RLS policies
│   └── setup.sql              # Initial setup (storage, realtime)
├── .editorconfig
├── .env.example               # Environment variables template
├── .gitignore
├── CONTRIBUTING.md            # Contribution guidelines
├── LICENSE                    # MIT License
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── prisma.config.ts
└── tsconfig.json
```

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph Client["🖥️ Client — Next.js App Router"]
        UI["React Components"]
        ZS["Zustand Stores"]
        RQ["React Query Cache"]
        IDB["IndexedDB — Offline Queue"]
    end

    subgraph Server["⚙️ Server"]
        API["Next.js API Routes"]
        MW["Auth Middleware"]
    end

    subgraph Services["☁️ Cloud Services"]
        SB["Supabase"]
        RD["Redis"]
        GR["Groq AI"]
    end

    subgraph Supabase["Supabase Platform"]
        AUTH["Authentication"]
        PG["PostgreSQL + RLS"]
        RT["Realtime"]
        ST["Storage"]
    end

    UI --> ZS
    UI --> RQ
    UI --> IDB
    RQ --> API
    API --> MW
    API --> SB
    API --> RD
    API --> GR
    SB --> AUTH
    SB --> PG
    SB --> RT
    SB --> ST
    RT -.->|"Real-time Events"| UI
```

> 📄 For detailed architecture documentation, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## 🗄️ Database

FLUX uses **8 Prisma models** with full **Row Level Security**:

| Model | Description |
|-------|-------------|
| `User` | User profiles & presence status |
| `UserSettings` | Notification, theme & privacy preferences |
| `Group` | Chat groups with invite codes & themes |
| `GroupMember` | Memberships with role hierarchy |
| `Message` | Messages (text, media, reply, forward) |
| `MessageReaction` | Emoji reactions |
| `MessageRead` | Read receipts |
| `Notification` | Real-time notification queue |

> 📄 For full schema details and ER diagrams, see [docs/DATABASE.md](docs/DATABASE.md).

---

## 🤖 KeroBOT AI Assistant

FLUX includes a built-in AI assistant powered by **Groq LLaMA 3.3 70B**.

- **Trigger**: Mention `@KeroBOT` in any group chat
- **Capabilities**: Context-aware responses, conversation memory, natural language
- **Languages**: Turkish & English
- **Character**: Friendly, intelligent, and helpful

> KeroBOT requires a [Groq API key](https://console.groq.com/). The app works without it — the AI feature is optional.

---

## 🧩 Key Components

### Custom React Hooks

| Hook | Purpose |
|------|---------|
| `usePresence` | Online status tracking via Supabase Realtime |
| `useTypingIndicator` | Real-time typing status broadcast |
| `useNotifications` | Push notification management |
| `useConnectionStatus` | Network connectivity monitoring |
| `useOfflineSync` | IndexedDB queue & automatic resync |
| `usePrefetch` | Data prefetching for navigation |
| `useIsMobile` | Responsive breakpoint detection |

### Zustand State Stores

| Store | Responsibility |
|-------|---------------|
| `useAuthStore` | Authentication state & user session |
| `useGroupsStore` | Group list, active group, CRUD |
| `useMessagesStore` | Messages, replies, edits, deletions |
| `useOnlineUsersStore` | Online presence & typing status |
| `useJoinRequestsStore` | Group join request management |
| `useUIStore` | Sidebar, modals, media viewer state |

---

## 📜 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Create optimized production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. **Fork** the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a **Pull Request**

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Technical architecture & data flow |
| [DATABASE.md](docs/DATABASE.md) | Schema, models, relationships & RLS |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deployment guides (Vercel, Docker) |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution guidelines |

---

<div align="center">

**Built with ❤️ by [Kerem](https://github.com/YOUR_USERNAME)**

⚡ FLUX — Communication at the speed of light

</div>
