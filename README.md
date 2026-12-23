# Diyartaş Hızlı Kargo

Diyartaş Kargo (www.diyartaskargo.com.tr) için modern, çok hızlı ve mobil uyumlu kurumsal web sitesi hazırla:

1. Ana Sayfa & Dönüşüm Odaklı Tasarım:
- Hero bölümünde hızlı "Kargo Takip" sorgulama alanı (Argem Deva Lojistik entegrasyonu için takip no/irsaliye no sorgulama formu ve durum gösterimi).
- "Hızlı Fiyat Teklifi / Kurye Çağır" formu (çıkış ili/ilçesi, varış ili, yük tipi: koli/palet/parça eşya, ağırlık/desi ve iletişim bilgileri).
- Tek tıkla arama ve doğrudan WhatsApp üzerinden teklif alma butonları.
- 75 yılı aşkın tecrübe, güvenilir taşımacılık ve geniş araç filosu vurgusu.

2. Hizmetlerimiz:
- İstanbul - Diyarbakır karşılıklı ambar ve parsiyel taşımacılık.
- Çevre iller dağıtım ağı (Mardin, Şanlıurfa, Bismil ve tüm Güneydoğu).
- Adresten alma ve adrese teslim çözümleri.
- Özel nakliyat, komple araç ve kurumsal taşımacılık.

3. Şubelerimiz & İletişim:
- Diyarbakır Merkez (Bağlar / Eski Buğday Pazarı, tel: 0412 251 04 04, 0501 600 93 55).
- İstanbul Avrupa Şubesi (Basın Ekspres Yolu Cemal Ulusoy Cd. Bahçelievler, tel: 0212 693 03 21, 0501 600 93 55).
- İstanbul Anadolu Şubesi (Tuzla Anadolu Mah. Kibar Sk., tel: 0507 111 99 44, 0538 242 41 18).
- Şanlıurfa Şubesi (Haliliye Mevlana Cd., tel: 0542 447 54 54).
- Her şube için doğrudan arama, Google Harita yol tarifi ve WhatsApp bağlantısı.

4. Müşteri Deneyimi & Altyapı:
- Argem Teknoloji (Deva DYS) API'si bağlandığında gerçek veriyi çekecek modüler kargo takip arayüzü (örnek takip kodlarıyla çalışan dinamik simülasyon).
- Google Ads kampanyalarında reklam tıklamalarını doğrudan telefon aramasına ve teklif talebine dönüştürecek yüksek dönüşüm optimizasyonu.
- Türkçe, profesyonel, lacivert/kırmızı/beyaz kurumsal lojistik renk paleti, modern tipografi ve temiz ikonlar.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/40ff5ebf-94a6-4f29-86c1-85c721fde5b0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


## Sectorlink deployment

The production static website uses the Sectorlink public API at
`https://api.diyartaskargo.com.tr/public`. The default is defined in
`src/lib/kargo-api.ts`; if setting `VITE_KARGO_API_BASE` for a build, use
that same URL (including `/public`). This variable is public, never a secret.

Run `bun run build:static` to generate `dist/static-site/`. This output
includes the independently authenticated management UI from `public/admin/`
at `/admin/` (HTML, CSS, JavaScript and Apache security headers). Keep all four
files together when publishing. No admin password or API key belongs here.

Lovable's server-rendered preview still uses its existing server-only
`KARGO_API_URL` and `KARGO_API_KEY` configuration; manage these in the
Lovable project's Secrets, not Git. For Sectorlink, the server-only URL uses
`https://api.diyartaskargo.com.tr` without `/public`. Uploading static files
to Sectorlink and syncing GitHub/Lovable are separate operations.
