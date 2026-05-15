# 🗄️ FLUX — Veritabanı Dokümantasyonu

Bu belge, FLUX projesinin veritabanı yapısını, tablolarını, ilişkilerini ve güvenlik politikalarını açıklar.

---

## Veritabanı Mimarisi

FLUX, **Supabase PostgreSQL** üzerinde çalışır ve **Prisma ORM** ile yönetilir. Tüm tablolarda **Row Level Security (RLS)** etkindir.

```mermaid
erDiagram
    User ||--o{ GroupMember : "has memberships"
    User ||--o{ Message : "sends"
    User ||--o{ MessageReaction : "reacts"
    User ||--o| UserSettings : "has settings"
    User ||--o{ Notification : "receives"
    Group ||--o{ GroupMember : "has members"
    Group ||--o{ Message : "contains"
    Message ||--o{ MessageReaction : "has reactions"
    Message ||--o{ MessageRead : "has reads"
    Message ||--o| Message : "reply_to"
```

---

## Modeller

### User
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Supabase Auth UID |
| `email` | String (unique) | Kullanıcı e-posta |
| `username` | String (unique) | Kullanıcı adı |
| `display_name` | String | Görünen ad |
| `avatar_url` | String? | Profil fotoğrafı URL |
| `bio` | String? | Biyografi |
| `status` | Enum | `online`, `offline`, `away` |
| `last_seen` | DateTime | Son çevrimiçi zamanı |

### UserSettings
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Ayar kaydı ID |
| `user_id` | UUID (FK → User) | Kullanıcı referansı |
| `notifications_enabled` | Boolean | Bildirim tercihi |
| `sound_enabled` | Boolean | Ses tercihi |
| `theme` | String | Tema tercihi |

### Group
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Grup ID |
| `name` | String | Grup adı |
| `description` | String? | Grup açıklaması |
| `avatar_url` | String? | Grup fotoğrafı |
| `invite_code` | String (unique) | Davet kodu |
| `theme` | String | Grup teması |
| `created_by` | UUID (FK → User) | Oluşturan kullanıcı |

### GroupMember
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Üyelik kaydı ID |
| `group_id` | UUID (FK → Group) | Grup referansı |
| `user_id` | UUID (FK → User) | Kullanıcı referansı |
| `role` | Enum | `admin`, `moderator`, `member` |
| `joined_at` | DateTime | Katılma zamanı |

### Message
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Mesaj ID |
| `group_id` | UUID (FK → Group) | Grup referansı |
| `user_id` | UUID (FK → User) | Gönderen kullanıcı |
| `content` | String | Mesaj içeriği |
| `type` | Enum | `text`, `image`, `video`, `file`, `system` |
| `reply_to_id` | UUID? (FK → Message) | Yanıtlanan mesaj |
| `is_edited` | Boolean | Düzenlenme durumu |
| `is_deleted` | Boolean | Silinme durumu |

### MessageReaction
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Reaksiyon ID |
| `message_id` | UUID (FK → Message) | Mesaj referansı |
| `user_id` | UUID (FK → User) | Kullanıcı referansı |
| `emoji` | String | Emoji karakteri |

### MessageRead
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Okunma kaydı ID |
| `message_id` | UUID (FK → Message) | Mesaj referansı |
| `user_id` | UUID (FK → User) | Okuyan kullanıcı |
| `read_at` | DateTime | Okunma zamanı |

### Notification
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID (PK) | Bildirim ID |
| `user_id` | UUID (FK → User) | Hedef kullanıcı |
| `type` | String | Bildirim tipi |
| `title` | String | Bildirim başlığı |
| `body` | String | Bildirim içeriği |
| `is_read` | Boolean | Okunma durumu |

---

## Row Level Security (RLS)

Tüm tablolarda RLS etkindir. Ana politikalar:

- **Users**: Herkes profilleri görebilir, kullanıcılar yalnızca kendi profillerini düzenleyebilir
- **Groups**: Yalnızca üyeler grup verilerine erişebilir
- **Messages**: Yalnızca grup üyeleri mesajları görebilir, kullanıcılar kendi mesajlarını düzenleyebilir/silebilir
- **GroupMembers**: Yalnızca admin rolündeki kullanıcılar üyelik yönetimi yapabilir

---

## Kurulum

1. `supabase/schema.sql` — Ana veritabanı şemasını ve RLS politikalarını oluşturur
2. `supabase/setup.sql` — Storage bucket, Realtime yayınları ve ek politikaları ayarlar
3. `npx prisma generate` — Prisma istemcisini oluşturur

> **Not**: Önce `schema.sql`, sonra `setup.sql` çalıştırılmalıdır.
