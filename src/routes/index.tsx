import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Truck, Clock, MapPin, Award, Package } from "lucide-react";
import { TrackingWidget } from "@/components/TrackingWidget";
import { QuoteForm } from "@/components/QuoteForm";
import { CallButton, WhatsAppButton } from "@/components/SiteChrome";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Diyartaş Kargo | İstanbul – Diyarbakır Ambar ve Kargo Taşımacılığı" },
    { name: "description", content: "75 yılı aşkın tecrübe. İstanbul – Diyarbakır ambar, parsiyel ve adrese teslim kargo. Kargo takip, hızlı fiyat teklifi ve kurye çağır." },
    { property: "og:title", content: "Diyartaş Kargo – 75 Yıllık Güvenilir Taşımacılık" },
    { property: "og:description", content: "İstanbul – Diyarbakır ve tüm Güneydoğu'ya hızlı, güvenli kargo. Hemen teklif alın." },
  ] }),
  component: Index,
});

const stats = [
  { icon: Award, v: "75+", l: "Yıllık tecrübe" },
  { icon: Truck, v: "Geniş", l: "Araç filosu" },
  { icon: MapPin, v: "4", l: "Şube" },
  { icon: Clock, v: "Her gün", l: "Düzenli sefer" },
];

function Index() {
  return (
    <>
      <section className="bg-hero text-secondary-foreground">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
          <div className="flex flex-col justify-center">
            <span className="w-fit rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">75 yılı aşkın tecrübe</span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">İstanbul ⇄ Diyarbakır<br />güvenle, zamanında.</h1>
            <p className="mt-4 max-w-md opacity-85">75 yılı aşkın tecrübe ve geniş araç filomuzla ambar, parsiyel ve adrese teslim taşımacılıkta Güneydoğu'nun güvenilir adresi.</p>
            <div className="mt-6 flex flex-wrap gap-3"><CallButton /><WhatsAppButton /></div>
          </div>
          <TrackingWidget />
        </div>
      </section>

      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="flex items-center gap-3"><s.icon className="h-8 w-8 text-primary" /><div><p className="font-display text-xl font-extrabold text-secondary">{s.v}</p><p className="text-xs text-muted-foreground">{s.l}</p></div></div>
          ))}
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
    </>
  );
}
