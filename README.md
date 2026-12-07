# HRFrontend

HR projesinin React + TypeScript arayüzü (Vite, Nginx). Backend, veritabanı, Kafka ve Docker Compose kurulumu [HRBackend](https://github.com/muratcandongel-5957/HRBackend) reposundadır.

İki repoyu yan yana klonlayın; backend'deki `compose.yaml`, `web` container'ını `../HRFrontend` klasöründen derler.

```powershell
git clone https://github.com/muratcandongel-5957/HRBackend.git
git clone https://github.com/muratcandongel-5957/HRFrontend.git
```

## Tam Docker kurulumu

HRBackend klasöründe `.\scripts\Start.ps1` çalıştırın. Arayüz: http://localhost:5185

## Yerel geliştirme

Gereksinimler: Node.js 24+, pnpm 11.25.0. Önce backend'de API'yi başlatın (Docker'da `docker compose up -d --wait api` veya `.\scripts\Start-Api.ps1`), tam Docker kurulumu açıksa önce `docker compose stop web` çalıştırın.

```powershell
.\scripts\Web.ps1 install
.\scripts\Web.ps1 dev
```

Vite `5185` portunda açılır; `/api` ve `/health` isteklerini `http://127.0.0.1:5085` adresindeki API'ye aktarır. API portu değişirse `vite.config.ts` içindeki proxy hedeflerini güncelleyin.

`Web.ps1`, PATH'teki pnpm'i veya Node ile gelen pnpm'i kullanır. Normal pnpm komutları da (`pnpm dev`, `pnpm build`, `pnpm preview`) repo kökünde çalıştırılabilir.

## Docker

`Dockerfile` uygulamayı derleyip `nginx-unprivileged` imajında `8080` portundan sunar. `nginx.conf`, `/api/` ve `/health/` isteklerini Compose ağındaki `api:8080` servisine iletir.
