import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { trackConversion } from "@/lib/site";
import { quoteWhatsAppUrl } from "@/lib/quote";

const schema = z.object({
  request_type: z.enum(["teklif", "kurye"]),
  from_city: z.string().trim().min(2, "Çıkış ilini yazın").max(60),
  from_district: z.string().trim().max(60).optional(),
  to_city: z.string().trim().min(2, "Varış ilini yazın").max(60),
  cargo_type: z.enum(["Koli", "Palet", "Parça eşya"]),
  weight: z.string().trim().max(30).optional(),
  full_name: z.string().trim().min(2, "Adınızı yazın").max(100),
  phone: z.string().trim().regex(/^[0-9+\s()-]{10,20}$/, "Geçerli bir telefon yazın"),
  note: z.string().trim().max(1000).optional(),
});
const field = "w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

export function QuoteForm() {
  const [type, setType] = useState<"teklif" | "kurye">("teklif");
  const [busy, setBusy] = useState(false);
  const [waUrl, setWaUrl] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = schema.safeParse({ ...raw, request_type: type });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Formu kontrol edin"); return; }
    // WhatsApp, tıklama anında açılmalı; aksi halde tarayıcı yeni pencereyi engeller.
    const url = quoteWhatsAppUrl(parsed.data);
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.href = url;
    trackConversion("quote");
    setWaUrl(url);
    // Talep ayrıca kayıt altına alınır; kayıt başarısız olsa da WhatsApp mesajı etkilenmez.
    setBusy(true);
    const row = { ...parsed.data, from_district: parsed.data.from_district || null, weight: parsed.data.weight || null, note: parsed.data.note || null };
    void import("@/integrations/supabase/client")
      .then(({ supabase }) => supabase.from("quote_requests").insert(row))
      .catch(() => undefined)
      .finally(() => setBusy(false));
  }

  if (waUrl) return (
    <div className="rounded-xl bg-card p-6 text-center shadow-elegant">
      <p className="font-display text-xl font-bold text-secondary">Talebiniz hazır!</p>
      <p className="mt-2 text-sm text-muted-foreground">Bilgileriniz WhatsApp mesajı olarak hazırlandı. WhatsApp'ta “Gönder”e basmanız yeterli.</p>
      <a href={waUrl} target="_blank" rel="noopener" className="mt-4 inline-flex items-center justify-center rounded-md bg-whatsapp px-5 py-3 font-semibold text-whatsapp-foreground">WhatsApp açılmadıysa buraya dokunun</a>
      <br />
      <button onClick={() => setWaUrl(null)} className="mt-4 text-sm font-semibold text-primary underline">Yeni talep</button>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl bg-card p-5 text-card-foreground shadow-elegant">
      <div className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1">
        {(["teklif", "kurye"] as const).map((t) => (
          <button type="button" key={t} onClick={() => setType(t)} className={"rounded py-2 text-sm font-semibold " + (type === t ? "bg-secondary text-secondary-foreground" : "text-muted-foreground")}>
            {t === "teklif" ? "Hızlı Fiyat Teklifi" : "Kurye Çağır"}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="from_city" placeholder="Çıkış ili *" className={field} />
        <input name="from_district" placeholder="Çıkış ilçesi" className={field} />
        <input name="to_city" placeholder="Varış ili *" className={field} />
        <select name="cargo_type" className={field} defaultValue="Koli"><option>Koli</option><option>Palet</option><option>Parça eşya</option></select>
        <input name="weight" placeholder="Ağırlık (kg) / Desi" className={field} />
        <input name="full_name" placeholder="Ad Soyad *" className={field} />
        <input name="phone" type="tel" placeholder="Telefon *" className={field + " sm:col-span-2"} />
      </div>
      <textarea name="note" rows={2} maxLength={1000} placeholder="Not (opsiyonel)" className={field} />
      <button disabled={busy} className="w-full rounded-md bg-primary py-3 font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
        {busy ? "Gönderiliyor…" : type === "teklif" ? "Ücretsiz Teklif Al" : "Kurye Talep Et"}
      </button>
    </form>
  );
}
