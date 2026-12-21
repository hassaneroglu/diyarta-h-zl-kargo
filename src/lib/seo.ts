/** Sayfa başlıkları ve paylaşım etiketleri: rotalar ve statik derleme aynı kaynağı kullanır. */
export const SITE_URL = "https://diyartaskargo.com.tr";
export const SITE_NAME = "Diyartaş Kargo";

export type PageSeo = {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  type?: "website" | "article";
  /** Kök dizine göre görsel yolu; yalnızca statik derlemede aynı adla bulunan dosyalar. */
  image?: string;
  noindex?: boolean;
};

export const PAGES = {
  "/": {
    title: "Diyartaş Kargo | İstanbul – Diyarbakır Ambar ve Kargo Taşımacılığı",
    description: "75 yılı aşkın tecrübe. İstanbul – Diyarbakır ambar, parsiyel ve adrese teslim kargo. Kargo takip, hızlı fiyat teklifi ve kurye çağır.",
    ogTitle: "Diyartaş Kargo – 75 Yıllık Güvenilir Taşımacılık",
    ogDescription: "İstanbul – Diyarbakır ve tüm Güneydoğu'ya hızlı, güvenli kargo. Hemen teklif alın.",
    image: "/images/foto-03.jpg",
  },
  "/hizmetler": {
    title: "Hizmetlerimiz | Diyartaş Kargo",
    description: "İstanbul – Diyarbakır ambar ve parsiyel taşımacılık, Güneydoğu dağıtım ağı, adresten alma, komple araç ve kurumsal nakliyat.",
    ogTitle: "Diyartaş Kargo Hizmetleri",
    ogDescription: "Ambar, parsiyel, adrese teslim, komple araç ve kurumsal taşımacılık.",
  },
  "/kargo-takip": {
    title: "Kargo Takip | Diyartaş Kargo",
    description: "İrsaliye veya takip numaranızla Diyartaş Kargo gönderinizin özetini ve durum zaman çizelgesini görüntüleyin.",
    ogTitle: "Diyartaş Kargo – Kargo Takip",
    ogDescription: "İrsaliye numaranızla gönderinizin durumunu anında öğrenin.",
  },
  "/subeler": {
    title: "Şubelerimiz & İletişim | Diyartaş Kargo",
    description: "Diyarbakır Merkez, İstanbul Avrupa, İstanbul Anadolu ve Şanlıurfa şubelerimizin adres ve telefonları. Tek tıkla arayın, yol tarifi alın.",
    ogTitle: "Diyartaş Kargo Şubeleri",
    ogDescription: "Diyarbakır, İstanbul ve Şanlıurfa şubelerimize tek tıkla ulaşın.",
  },
  "/kurumsal-giris": {
    title: "Kurumsal Giriş | Diyartaş Kargo",
    description: "Diyartaş Kargo Müşteri Giriş Portalı: müşteri kodunuz ve şifrenizle giriş yapın.",
    ogTitle: "Diyartaş Kargo – Müşteri Giriş Portalı",
    ogDescription: "Sözleşmeli kurumsal müşterilerimiz için giriş ekranı.",
  },
  "/portal": {
    title: "Kurumsal Müşteri Portalı | Diyartaş Kargo",
    description: "Diyartaş Kargo kurumsal müşterileri için gönderi sorgulama, tesellüm fişi ve teslimat evrakı ekranı.",
    ogTitle: "Diyartaş Kargo – Kurumsal Müşteri Portalı",
    ogDescription: "Kurumsal müşteriler için gönderi sorgulama ekranı.",
    noindex: true,
  },
  "/cerez-politikasi": {
    title: "Çerez Politikası | Diyartaş Kargo",
    description: "Diyartaş Kargo sitesinde kullanılan zorunlu çerezler, portal oturum kayıtları, analitik ve pazarlama tercihleri.",
    ogTitle: "Çerez Politikası | Diyartaş Kargo",
    ogDescription: "Sitemizde tarayıcınızda hangi kayıtların, ne amaçla tutulduğunu açıklıyoruz.",
    type: "article",
  },
  "/kvkk-aydinlatma": {
    title: "KVKK Aydınlatma Metni | Diyartaş Kargo",
    description: "Diyartaş Kargo'nun 6698 sayılı Kanun kapsamında kişisel verileri işleme amaçları, aktarımı ve ilgili kişi hakları.",
    ogTitle: "KVKK Aydınlatma Metni | Diyartaş Kargo",
    ogDescription: "Kişisel verilerinizin hangi amaçlarla işlendiği ve haklarınızı nasıl kullanabileceğiniz.",
    type: "article",
  },
} satisfies Record<string, PageSeo>;
export type PagePath = keyof typeof PAGES;

/** Sayfanın kök dizindeki tam adresi (alt dizin öneki içermez). */
export const pageUrl = (path: PagePath) => SITE_URL + (path === "/" ? "/" : path);

export type MetaTag = { name: string; content: string } | { property: string; content: string };

export function seoTags(path: PagePath): { title: string; canonical: string; meta: MetaTag[] } {
  const page: PageSeo = PAGES[path];
  const url = pageUrl(path);
  const meta: MetaTag[] = [
    { name: "description", content: page.description },
    { property: "og:title", content: page.ogTitle },
    { property: "og:description", content: page.ogDescription },
    { property: "og:type", content: page.type ?? "website" },
    { property: "og:url", content: url },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "tr_TR" },
    { name: "twitter:card", content: page.image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: page.ogTitle },
    { name: "twitter:description", content: page.ogDescription },
  ];
  if (page.image) {
    meta.push({ property: "og:image", content: SITE_URL + page.image }, { name: "twitter:image", content: SITE_URL + page.image });
  }
  if (page.noindex) meta.push({ name: "robots", content: "noindex" });
  return { title: page.title, canonical: url, meta };
}

/** Rota `head()` değeri: tek başlık, açıklama, Open Graph / Twitter etiketleri ve canonical bağlantısı. */
export function pageHead(path: PagePath) {
  const tags = seoTags(path);
  return { meta: [{ title: tags.title }, ...tags.meta], links: [{ rel: "canonical", href: tags.canonical }] };
}
