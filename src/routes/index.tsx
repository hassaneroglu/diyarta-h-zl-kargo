import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Truck, Clock, MapPin, Award, Package, Warehouse, Home, Network, Building2, ArrowRight, Phone } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TrackingWidget } from "@/components/TrackingWidget";
import { QuoteForm } from "@/components/QuoteForm";
import { CallButton, WhatsAppButton } from "@/components/SiteChrome";
import { Gallery } from "@/components/Gallery";
import { photo } from "@/lib/gallery";
import { branchPhones, tel, trackConversion } from "@/lib/site";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { galeri?: "tir" | "depo" } => {
    const g = search["galeri"];
    return g === "tir" || g === "depo" ? { galeri: g } : {};
  },
  head: () => ({ meta: [
    { title: "Diyartaş Kargo | İstanbul – Diyarbakır Ambar ve Kargo Taşımacılığı" },
    { name: "description", content: "75 yılı aşkın tecrübe. İstanbul – Diyarbakır ambar, parsiyel ve adrese teslim kargo. Kargo takip, hızlı fiyat teklifi ve kurye çağır." },
    { property: "og:title", content: "Diyartaş Kargo – 75 Yıllık Güvenilir Taşımacılık" },
    { property: "og:description", content: "İstanbul – Diyarbakır ve tüm Güneydoğu'ya hızlı, güvenli kargo. Hemen teklif alın." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

const heroPhoto = photo(3);

const stats = [
  { icon: Award, v: "75+", l: "Yıllık tecrübe" },
  { icon: Truck, v: "Geniş", l: "Araç filosu" },
  { icon: MapPin, v: "4", l: "Şube" },
  { icon: Clock, v: "Her gün", l: "Düzenli sefer" },
];

const cargoServices = [
  { icon: Warehouse, img: photo(9), t: "İstanbul ⇄ Diyarbakır Ambar & Parsiyel", d: "Karşılıklı düzenli seferlerle ekonomik ambar ve parsiyel yük taşımacılığı." },
  { icon: Home, img: photo(16), t: "Adresten Alım & Adrese Teslim", d: "Yükünüzü kapınızdan alır, alıcının adresine güvenle teslim ederiz." },
  { icon: Package, img: photo(15), t: "Parça Eşya ve Paletli Yük", d: "Koli, parça eşya ve paletli yükleriniz özenle yüklenir, emniyetle taşınır." },
  { icon: Network, img: photo(4), t: "Çevre İller Dağıtım Ağı", d: "Mardin, Şanlıurfa, Bismil ve çevre ilçelere hızlı aktarma ve dağıtım." },
  { icon: Building2, img: photo(8), t: "Kurumsal Sözleşmeli & Özel Araç", d: "Firmalara sözleşmeli düzenli taşıma, ihtiyaca özel komple araç çözümleri." },
];

const faqs = [
  ["İstanbul - Diyarbakır teslimat süresi nedir?", "Düzenli seferlerimizle İstanbul - Diyarbakır arası teslimat 24-48 saat içinde gerçekleşir."],
  ["Adresten alım ve adrese teslim var mı?", "Evet. İstanbul ve Diyarbakır içinde adresten alım ve adrese teslimat hizmeti veriyoruz."],
  ["Fiyatlar nasıl hesaplanır?", "Fiyatlar ağırlık, desi ve yük cinsine göre ekonomik ambar tarifemizle hesaplanır. Teklif formunu doldurun veya bizi arayın."],
  ["Kargolar sigortalı mı?", "Evet. Tüm taşımalarımız sigortalı ve emniyetli şekilde yapılır."],
  ["Kargo takibi nasıl yapılır?", "Ana sayfadaki Kargo Takip kutusuna veya Kargo Takip sayfasına takip ya da irsaliye numaranızı yazarak anlık sorgulama yapabilirsiniz."],
  ["Hangi bölgelere hizmet veriyorsunuz?", "İstanbul, Diyarbakır, Şanlıurfa, Mardin, Batman ve çevre ilçelere hizmet veriyoruz."],
] as const;

function Index() {
  return (
    <>
      <section className="relative isolate bg-hero text-secondary-foreground">
        <img src={heroPhoto.full} alt="" fetchPriority="high" width={1599} height={899} className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
          <div className="flex min-w-0 flex-col justify-center">
            <span className="w-fit rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">75 yılı aşkın tecrübe</span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">İstanbul ⇄ Diyarbakır<br />güvenle, zamanında.</h1>
            <p className="mt-4 max-w-md opacity-85">75 yılı aşkın tecrübe ve geniş araç filomuzla ambar, parsiyel ve adrese teslim taşımacılıkta Güneydoğu'nun güvenilir adresi.</p>
            <div className="mt-6 flex flex-wrap gap-3"><CallButton /><WhatsAppButton /></div>
          </div>
          <TrackingWidget />
        </div>
      </section>

      <section aria-label="Şube telefonları" className="bg-secondary text-secondary-foreground">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 py-6 lg:grid-cols-4">
          {branchPhones.map((b) => (
            <div key={b.name} className="rounded-lg bg-card p-4 text-card-foreground">
              <p className="flex items-center gap-2 font-display text-sm font-bold text-secondary"><MapPin className="h-4 w-4 shrink-0 text-primary" />{b.name}</p>
              <div className="mt-2 flex flex-col gap-1">
                {b.phones.map((p) => (
                  <a key={p} href={tel(p)} onClick={() => trackConversion("call")} className="inline-flex items-center gap-2 whitespace-nowrap rounded-md py-1 text-sm font-semibold text-secondary hover:text-primary"><Phone className="h-4 w-4 shrink-0 text-primary" />{p}</a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="flex items-center gap-3"><s.icon className="h-8 w-8 text-primary" /><div><p className="font-display text-xl font-extrabold text-secondary">{s.v}</p><p className="text-xs text-muted-foreground">{s.l}</p></div></div>
          ))}
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-3xl font-extrabold text-secondary">Kargo Hizmetlerimiz</h2>
          <p className="mt-2 text-muted-foreground">Her yük için doğru, güvenli ve ekonomik çözüm.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cargoServices.map((c) => (
              <article key={c.t} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:shadow-elegant">
                <div className="relative aspect-video bg-muted">
                  <img src={c.img.thumb} alt={c.img.alt} loading="lazy" width={800} height={450} className="size-full object-cover" />
                  <span className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-elegant ring-2 ring-card"><c.icon className="h-5 w-5" /></span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-lg font-bold text-secondary">{c.t}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{c.d}</p>
                  <a href="#teklif" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Teklif Al <ArrowRight className="h-4 w-4" /></a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="teklif" className="bg-muted">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-secondary">Hızlı Fiyat Teklifi / Kurye Çağır</h2>
            <p className="mt-3 text-muted-foreground">Formu doldurun, dakikalar içinde sizi arayalım. Acele mi? Hemen arayın veya WhatsApp'tan yazın.</p>
            <ul className="mt-6 space-y-3 text-sm">
              {[["Koli, palet, parça eşya", Package], ["Adresten alım, adrese teslim", Truck], ["Sigortalı ve güvenli taşıma", ShieldCheck]].map(([t, I]) => {
                const Icon = I as typeof Package;
                return <li key={t as string} className="flex items-center gap-2"><Icon className="h-5 w-5 text-primary" />{t as string}</li>;
              })}
            </ul>
            <Link to="/hizmetler" className="mt-6 inline-block font-semibold text-primary underline">Tüm hizmetlerimiz →</Link>
          </div>
          <QuoteForm />
        </div>
      </section>
      <Gallery />
      <section className="bg-background">
        <div className="mx-auto max-w-3xl px-4 py-14">
          <h2 className="text-center font-display text-3xl font-extrabold text-secondary">Sık Sorulan Sorular</h2>
          <Accordion type="single" collapsible className="mt-8 rounded-xl border border-border bg-card px-5">
            {faqs.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left font-semibold text-secondary hover:text-primary">{q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}
