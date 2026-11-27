import { createFileRoute } from "@tanstack/react-router";
import { Warehouse, Network, Home, Truck } from "lucide-react";
import { CallButton, WhatsAppButton } from "@/components/SiteChrome";

export const Route = createFileRoute("/hizmetler")({
  head: () => ({ meta: [
    { title: "Hizmetlerimiz | Diyartaş Kargo" },
    { name: "description", content: "İstanbul – Diyarbakır ambar ve parsiyel taşımacılık, Güneydoğu dağıtım ağı, adresten alma, komple araç ve kurumsal nakliyat." },
    { property: "og:title", content: "Diyartaş Kargo Hizmetleri" },
    { property: "og:description", content: "Ambar, parsiyel, adrese teslim, komple araç ve kurumsal taşımacılık." },
  ] }),
  component: Services,
});

const services = [
  { icon: Warehouse, t: "İstanbul – Diyarbakır Ambar & Parsiyel", d: "İki şehir arasında karşılıklı, düzenli seferlerle koli, palet ve parsiyel yük taşımacılığı." },
  { icon: Network, t: "Güneydoğu Dağıtım Ağı", d: "Mardin, Şanlıurfa, Bismil ve tüm Güneydoğu illerine hızlı aktarma ve dağıtım." },
  { icon: Home, t: "Adresten Alma & Adrese Teslim", d: "Yükünüzü kapınızdan alıyor, alıcının adresine güvenle teslim ediyoruz." },
  { icon: Truck, t: "Özel Nakliyat, Komple Araç & Kurumsal", d: "Size özel komple araç, firmalara düzenli sözleşmeli kurumsal taşımacılık çözümleri." },
];

function Services() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="font-display text-4xl font-extrabold text-secondary">Hizmetlerimiz</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">75 yılı aşkın tecrübemizle her ölçekte yük için doğru çözüm.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {services.map((s) => (
          <article key={s.t} className="rounded-xl border border-border border-l-4 border-l-primary bg-card p-6">
            <s.icon className="h-9 w-9 text-primary" />
            <h2 className="mt-4 font-display text-xl font-bold text-secondary">{s.t}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
          </article>
        ))}
      </div>
      <div className="mt-12 flex flex-col items-start gap-4 rounded-xl bg-secondary p-8 text-secondary-foreground md:flex-row md:items-center md:justify-between">
        <p className="font-display text-2xl font-bold">Yükünüz için hemen fiyat alın.</p>
        <div className="flex flex-wrap gap-3"><CallButton /><WhatsAppButton /></div>
      </div>
    </section>
  );
}
