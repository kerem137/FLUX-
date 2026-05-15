# FLUX'a Katkı Sağlama Rehberi

FLUX'a katkıda bulunmak istediğiniz için teşekkürler! 🎉

## 🚀 Başlangıç

1. **Fork** yapın
2. Feature branch oluşturun (`git checkout -b feature/harika-ozellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'feat: harika özellik eklendi'`)
4. Branch'e push yapın (`git push origin feature/harika-ozellik`)
5. **Pull Request** açın

## 📋 Geliştirme Ortamı

```bash
# Bağımlılıkları yükleyin
npm install

# .env.example dosyasını kopyalayın
cp .env.example .env.local

# Geliştirme sunucusunu başlatın
npm run dev
```

## 📝 Commit Mesajları

[Conventional Commits](https://www.conventionalcommits.org/) formatını kullanın:

| Prefix | Açıklama |
|--------|----------|
| `feat:` | Yeni özellik |
| `fix:` | Bug düzeltmesi |
| `docs:` | Dokümantasyon değişikliği |
| `style:` | Kod formatı (işlev değişikliği yok) |
| `refactor:` | Yeniden yapılandırma |
| `perf:` | Performans iyileştirmesi |
| `test:` | Test ekleme/düzeltme |
| `chore:` | Genel bakım |

## 🔍 Pull Request Kuralları

- PR açıklamasında yaptığınız değişiklikleri açıklayın
- Mevcut testlerin geçtiğinden emin olun
- `npm run build` hatasız tamamlanmalı
- TypeScript hataları olmamalı

## 📦 Proje Yapısı

Değişiklik yapmadan önce proje yapısını anlamak için [README.md](README.md) dosyasını inceleyin.

## ❓ Sorular

Herhangi bir sorunuz varsa, lütfen bir **Issue** açmaktan çekinmeyin.

---

Her türlü katkı için teşekkürler! 💜
