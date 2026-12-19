import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Checkbox } from "@/components/ui/checkbox";
import { clearPortalCache, portalLogin, readSession, saveSession } from "@/lib/portal-session";

export const Route = createFileRoute("/kurumsal-giris")({
  head: () => ({ meta: [
    { title: "Kurumsal Giriş | Diyartaş Kargo" },
    { name: "description", content: "Diyartaş Kargo Müşteri Giriş Portalı: müşteri kodunuz ve şifrenizle giriş yapın." },
    { property: "og:title", content: "Diyartaş Kargo – Müşteri Giriş Portalı" },
    { property: "og:description", content: "Sözleşmeli kurumsal müşterilerimiz için giriş ekranı." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: KurumsalGiris,
});

const field = "mt-1 w-full rounded-md border border-input bg-background px-3 py-3 text-sm outline-hidden focus:ring-2 focus:ring-ring";

function KurumsalGiris() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const login = useMutation({ mutationFn: portalLogin });

  // Açık oturum varsa giriş ekranı yerine doğrudan portal açılır.
  useEffect(() => {
    if (readSession()) void navigate({ to: "/portal", replace: true });
  }, [navigate]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const creds = { musteri_kodu: String(f.get("musteriKodu") ?? "").trim(), sifre: String(f.get("sifre") ?? ""), donem: String(f.get("donem") ?? "").trim() };
    login.mutate(creds, {
      onSuccess: (session) => {
        clearPortalCache(queryClient);
        saveSession(session, remember);
        void navigate({ to: "/portal" });
      },
    });
  }

  return (
    <section className="bg-hero">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
        <div className="flex flex-col justify-center text-secondary-foreground">
          <div className="w-fit rounded-lg bg-background p-4">
            <BrandLogo className="w-80" />
          </div>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight">MÜŞTERİ GİRİŞ PORTALI</h1>
          <p className="mt-3 max-w-md opacity-85">Sözleşmeli kurumsal müşterilerimiz gönderilerini, tesellüm fişlerini ve teslimat evraklarını buradan takip eder. Tek bir gönderi sorgulamak için Kargo Takip sayfasını kullanabilirsiniz.</p>
        </div>
        <form onSubmit={submit} className="rounded-xl bg-card p-6 text-card-foreground shadow-elegant">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-secondary"><LockKeyhole className="h-5 w-5 text-primary" /> Giriş Yap</h2>
          <label className="mt-5 block text-sm font-semibold text-secondary">Müşteri Kodu
            <input name="musteriKodu" required maxLength={30} autoComplete="username" className={field} />
          </label>
          <label htmlFor="sifre" className="mt-4 block text-sm font-semibold text-secondary">Şifre</label>
          <div className="relative">
            <input id="sifre" name="sifre" type={show ? "text" : "password"} required maxLength={100} autoComplete="current-password" className={`${field} pr-11`} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Şifreyi gizle" : "Şifreyi göster"} aria-pressed={show} className="absolute inset-y-0 right-0 mt-1 flex w-11 items-center justify-center text-muted-foreground hover:text-secondary">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <label className="mt-4 block text-sm font-semibold text-secondary">Dönem
            <input name="donem" required inputMode="numeric" pattern="[0-9]{4}" defaultValue="2026" maxLength={4} className={field} />
          </label>
          <div className="mt-4 flex items-center gap-2">
            <Checkbox id="hatirla" checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
            <label htmlFor="hatirla" className="text-sm font-semibold text-secondary">Beni Hatırla</label>
          </div>
          <button disabled={login.isPending} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
            {login.isPending && <Loader2 className="h-4 w-4 animate-spin" />}{login.isPending ? "Giriş yapılıyor…" : "Sisteme Giriş Yap"}
          </button>
          {login.isPending && <p className="mt-2 text-xs text-muted-foreground">Sunucuya bağlanılıyor, ilk giriş birkaç saniye sürebilir...</p>}
          {login.isError && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-md bg-accent p-4 text-sm font-semibold text-secondary">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{login.error.message}
            </p>
          )}
          <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            Giriş yaparken paylaştığınız bilgiler <Link to="/kvkk-aydinlatma" className="font-semibold text-secondary underline underline-offset-2">KVKK Aydınlatma Metni</Link> kapsamında işlenir. Oturumunuz için tarayıcınızda tutulan kayıtlar <Link to="/cerez-politikasi" className="font-semibold text-secondary underline underline-offset-2">Çerez Politikası</Link>'nda açıklanmıştır.
          </p>
        </form>
      </div>
    </section>
  );
}
