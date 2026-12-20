# Diyartaş Kargo — Sectorlink /demo yükleme dosyaları

Bu klasörün **içindeki her şeyi** (gizli `.htaccess` dahil) hostingde `public_html/demo/` (Windows/Plesk'te `httpdocs/demo/`) klasörüne yükleyin.

- Linux/cPanel: `.htaccess` kullanılır, `web.config` zararsızdır.
- Windows/Plesk: `web.config` kullanılır, `.htaccess` zararsızdır.
- Bu `BENIOKU.md` dosyasını yüklemeniz gerekmez.

Site, kargo takip ve kurumsal portal için `https://diyartas-kargo-api.onrender.com/public` adresini çağırır. Dosyalarda hiçbir API anahtarı yoktur.
Kaynak kod: `sectorlink-kaynak` dalı → `npm install` → `npm run build:sectorlink` → `dist-sectorlink/`.
