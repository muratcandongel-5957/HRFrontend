# HRFrontend — Claude Code proje rehberi

Bu proje 27 Kasım 2026'da ChatGPT Codex Desktop'ta tek klasör (`C:\Projeler\HR`, `src/web`) olarak kuruldu. 7 Aralık 2026'da frontend ve backend ayrı repolara bölündü. Claude Code buradan devam eder.

## Proje
- Bu repo: `C:\Projeler\HRFrontend` → https://github.com/muratcandongel-5957/HRFrontend (public, dal `main`)
- Kardeş repo (API, MSSQL, Kafka, compose): `C:\Projeler\HRBackend` → https://github.com/muratcandongel-5957/HRBackend. Backend işi orada yapılır ve oranın `CLAUDE.md` dosyası geçerlidir (mimari, altyapı, makine kısıtları orada).
- Şu an altyapı iskeleti: tek ekranda Kafka → MSSQL test mesajı gönderme/listeleme. İş ekranları henüz yok.

## Mimari
- React 19 + TypeScript + Vite. Paket yöneticisi pnpm 11.25.0 (`pnpm-lock.yaml`). Node 24+.
- `src/App.tsx`, `src/main.tsx`, `src/styles.css`.
- Geliştirme: `scripts/Web.ps1 dev` → http://localhost:5185; `/api` ve `/health` → `http://127.0.0.1:5085`.
- Docker: `Dockerfile` + `nginx.conf` (`/api/`, `/health/` → `api:8080`). İmaj backend'deki `compose.yaml` ile `../HRFrontend` klasöründen derlenir.

## Bu makinede bilinen kısıtlar
- `npm` ve `gh` PATH'te değil. `scripts/Web.ps1` Node ile gelen pnpm'i bulur.

## Çalışma kuralları (kullanıcının tercihleri)
- Yanıtlar Türkçe; kısa, sonuç odaklı özet.
- **Commit/push yalnızca kullanıcı açıkça söyleyince.** `.env` ve yerel ayarlar commit'e girmez.
- Her değişiklikten sonra `Web.ps1 build` (tsc + vite) ve mümkünse çalışan API'ye karşı canlı kontrol.
- Geri alınamaz işlemler için önce onay iste.
