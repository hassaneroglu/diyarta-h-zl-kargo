import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, MessageCircle, Navigation } from "lucide-react";
import { branches, tel, wa, waFromPhone, mapUrl, trackConversion } from "@/lib/site";

export const Route = createFileRoute("/subeler")({
  head: () => ({ meta: [
    { title: "Şubelerimiz & İletişim | Diyartaş Kargo" },
    { name: "description", content: "Diyarbakır Merkez, İstanbul Avrupa, İstanbul Anadolu ve Şanlıurfa şubelerimizin adres ve telefonları. Tek tıkla arayın, yol tarifi alın." },
    { property: "og:title", content: "Diyartaş Kargo Şubeleri" },
    { property: "og:description", content: "Diyarbakır, İstanbul ve Şanlıurfa şubelerimize tek tıkla ulaşın." },
  ] }),
  component: Branches,
});

function Branches() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="font-display text-4xl font-extrabold text-secondary">Şubelerimiz & İletişim</h1>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {branches.map((b) => (
          <article key={b.name} className="flex flex-col rounded-xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-bold text-secondary">{b.name}</h2>
            <p className="mt-2 flex gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4 shrink-0 text-primary" />{b.address}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {b.phones.map((p) => <a key={p} href={tel(p)} onClick={() => trackConversion("call")} className="inline-flex items-center gap-1 rounded-md bg-muted px-3 py-2 text-sm font-semibold text-secondary"><Phone className="h-4 w-4" />{p}</a>)}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-sm font-semibold">
              <a href={tel(b.phones[0] ?? "")} onClick={() => trackConversion("call")} className="flex items-center justify-center gap-1 rounded-md bg-primary py-2.5 text-primary-foreground"><Phone className="h-4 w-4" />Ara</a>
              <a href={wa("Merhaba, " + b.name + " için bilgi almak istiyorum.", waFromPhone(b.mobile))} target="_blank" rel="noopener" onClick={() => trackConversion("whatsapp")} className="flex items-center justify-center gap-1 rounded-md bg-whatsapp py-2.5 text-whatsapp-foreground"><MessageCircle className="h-4 w-4" />WhatsApp</a>
              <a href={mapUrl(b.address)} target="_blank" rel="noopener" className="flex items-center justify-center gap-1 rounded-md bg-secondary py-2.5 text-secondary-foreground"><Navigation className="h-4 w-4" />Yol Tarifi</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
