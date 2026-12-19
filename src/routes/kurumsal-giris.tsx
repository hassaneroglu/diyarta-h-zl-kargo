import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, Info, LockKeyhole } from "lucide-react";
import { CallButton } from "@/components/SiteChrome";

export const Route = createFileRoute("/kurumsal-giris")({
  head: () => ({ meta: [
    { title: "Kurumsal Giriş | Diyartaş Kargo" },
    { name: "description", content: "Diyartaş Kargo Kurumsal Müşteri Portalı: müşteri kodunuz ve şifrenizle giriş yapın." },
    { property: "og:title", content: "Diyartaş Kargo – Kurumsal Müşteri Portalı" },
    { property: "og:description", content: "Sözleşmeli kurumsal müşterilerimiz için giriş ekranı." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: KurumsalGiris,
});

const field = "mt-1 w-full rounded-md border border-input bg-background px-3 py-3 text-sm outline-hidden focus:ring-2 focus:ring-ring";

/** Portal API'si bağlandığında yalnızca bu fonksiyon gerçek giriş çağrısıyla değiştirilir. */
async function signInCorporate(_creds: { musteriKodu: string; sifre: string; donem: string }): Promise<{ ok: boolean; message: string }> {
  return { ok: false, message: "Kurumsal Müşteri Portalı çok yakında hizmetinizde. Şimdilik gönderi ve cari bilgileriniz için şubenizi arayabilirsiniz." };
}

function KurumsalGiris() {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const r = await signInCorporate({ musteriKodu: String(f.get("musteriKodu") ?? ""), sifre: String(f.get("sifre") ?? ""), donem: String(f.get("donem") ?? "") });
    setBusy(false);
    setMessage(r.message);
  }

  return (
    <section className="bg-hero">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
        <div className="flex flex-col justify-center text-secondary-foreground">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Building2 className="h-6 w-6" /></span>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight">Kurumsal Müşteri Portalı</h1>
          <p className="mt-3 max-w-md opacity-85">Sözleşmeli kurumsal müşterilerimiz gönderilerini ve cari hareketlerini buradan takip eder. Tek bir gönderi sorgulamak için Kargo Takip sayfasını kullanabilirsiniz.</p>
        </div>
        <form onSubmit={submit} className="rounded-xl bg-card p-6 text-card-foreground shadow-elegant">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-secondary"><LockKeyhole className="h-5 w-5 text-primary" /> Giriş Yap</h2>
          <label className="mt-5 block text-sm font-semibold text-secondary">Müşteri Kodu
            <input name="musteriKodu" required maxLength={30} autoComplete="username" className={field} />
          </label>
          <label className="mt-4 block text-sm font-semibold text-secondary">Şifre
            <input name="sifre" type="password" required maxLength={100} autoComplete="current-password" className={field} />
          </label>
          <label className="mt-4 block text-sm font-semibold text-secondary">Dönem
            <input name="donem" required inputMode="numeric" pattern="[0-9]{4}" defaultValue="2026" maxLength={4} className={field} />
          </label>
          <button disabled={busy} className="mt-6 w-full rounded-md bg-primary py-3 font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">{busy ? "Giriş yapılıyor…" : "Giriş Yap"}</button>
          {message && (
            <div role="status" className="mt-4 rounded-md bg-accent p-4 text-sm text-secondary">
              <p className="flex items-start gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{message}</p>
              <CallButton className="mt-3 w-full py-2.5 text-sm" />
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
