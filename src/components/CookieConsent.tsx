import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from "@/lib/consent";

const PURPOSES: Purpose[] = ["analytics", "advertising"];
const OPEN_EVENT = "cerez-tercihleri-ac";

/** Footer'daki "Çerez Tercihleri" gibi kalıcı bağlantılar tercih penceresini bununla açar. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

// Üç düğme de aynı boyut, ağırlık ve renkte: hiçbiri diğerinden öne çıkmaz.
const choiceButton = "rounded-md border border-secondary bg-background px-2 py-3 text-xs font-bold sm:px-4 sm:text-sm text-secondary transition hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

type Switches = Record<Purpose, boolean>;
const OFF: Switches = { analytics: false, advertising: false };

export function CookieConsent({ aboveActionBar }: { aboveActionBar: boolean }) {
  const [banner, setBanner] = useState(false);
  const [open, setOpen] = useState(false);
  const [switches, setSwitches] = useState<Switches>(OFF);
  const [gpc, setGpc] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    const check = () => void needsAnswer(PURPOSES).then((v) => { if (alive) setBanner(v); });
    check();
    const off = onConsentChange(check);
    const onOpen = () => {
      setGpc((navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
      // Anahtarlar yalnızca daha önce açıkça izin verilen amaçlar için açık gelir.
      setSwitches({ analytics: readChoice("analytics") === "granted", advertising: readChoice("advertising") === "granted" });
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => { alive = false; off(); window.removeEventListener(OPEN_EVENT, onOpen); };
  }, []);

  // Bant sayfanın sonunu örtmesin: göründüğü sürece sayfa altına bant yüksekliği kadar boşluk eklenir.
  useEffect(() => {
    const el = panel.current;
    if (!banner || !el) return;
    const pad = () => { document.body.style.paddingBottom = `${el.offsetHeight}px`; };
    pad();
    const ro = new ResizeObserver(pad);
    ro.observe(el);
    return () => { ro.disconnect(); document.body.style.paddingBottom = ""; };
  }, [banner]);

  const answerAll = (choice: "granted" | "denied") => {
    saveChoices({ analytics: choice, advertising: choice });
    setOpen(false);
  };
  const save = () => {
    saveChoices({ analytics: switches.analytics ? "granted" : "denied", advertising: switches.advertising ? "granted" : "denied" });
    setOpen(false);
  };

  return (
    <>
      {banner && (
        <div ref={panel} role="region" aria-label="Çerez tercihleri" className={cn("fixed inset-x-0 z-50 border-t border-border bg-background shadow-elegant", aboveActionBar ? "bottom-[65px] md:bottom-0" : "bottom-0")}>
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
            <p className="min-w-0 text-sm leading-relaxed text-foreground">
              Ziyaretleri kimliğinizi belirlemeden sayıyoruz. Kabul ederseniz tıklamaları da ölçeriz. Bu, siteyi geliştirmemize ve reklamlarımızı ölçmemize yardımcı olur.{" "}
              <Link to="/cerez-politikasi" className="font-semibold text-secondary underline underline-offset-2">Çerez Politikası</Link>{" · "}
              <Link to="/kvkk-aydinlatma" className="font-semibold text-secondary underline underline-offset-2">KVKK Aydınlatma Metni</Link>
            </p>
            <div className="grid shrink-0 grid-cols-3 gap-2">
              <button type="button" className={choiceButton} onClick={() => answerAll("denied")}>Tümünü Reddet</button>
              <button type="button" className={choiceButton} onClick={openCookieSettings}>Tercihleri Yönet</button>
              <button type="button" className={choiceButton} onClick={() => answerAll("granted")}>Tümünü Kabul Et</button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-secondary">Çerez Tercihleri</DialogTitle>
            <DialogDescription>
              Hangi amaçlara izin verdiğinizi buradan seçebilir, dilediğiniz zaman değiştirebilirsiniz. Ayrıntılar için{" "}
              <Link to="/cerez-politikasi" onClick={() => setOpen(false)} className="font-semibold text-secondary underline underline-offset-2">Çerez Politikası</Link>.
            </DialogDescription>
          </DialogHeader>

          {gpc && <p className="rounded-md bg-accent p-3 text-sm font-semibold text-secondary">Tarayıcınız gizlilik sinyali (Global Privacy Control) gönderiyor; bu nedenle analitik ve pazarlama kapalı tutulur.</p>}

          <ul className="divide-y divide-border rounded-lg border border-border">
            <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 p-4">
              <div className="min-w-0">
                <p className="font-semibold text-secondary">Zorunlu Çerezler & Portal Oturumu</p>
                <p className="mt-1 text-sm text-muted-foreground">Sitenin çalışması, kurumsal portal oturumunuz, tema ve yazı boyutu ayarınız ile bu tercihlerin hatırlanması için gereklidir; kapatılamaz.</p>
              </div>
              <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-bold text-secondary">Her zaman etkin</span>
            </li>
            <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 p-4">
              <div className="min-w-0">
                <p id="cerez-analitik" className="font-semibold text-secondary">Analitik Çerezler</p>
                <p className="mt-1 text-sm text-muted-foreground">Analitik, Lovable tarafından sağlanır. Ziyaretleri kimliğinizi belirlemeden sayıyoruz. Açarsanız tıklamaları da ölçeriz.</p>
              </div>
              <Switch aria-labelledby="cerez-analitik" disabled={gpc} checked={!gpc && switches.analytics} onCheckedChange={(v) => setSwitches((s) => ({ ...s, analytics: v }))} />
            </li>
            <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 p-4">
              <div className="min-w-0">
                <p id="cerez-pazarlama" className="font-semibold text-secondary">Pazarlama Çerezleri</p>
                <p className="mt-1 text-sm text-muted-foreground">Reklam ölçümü, Google Ads tarafından sağlanır. Reklamlarımızdan gelen arama ve teklif taleplerini ölçmek içindir. Şu an sitede üçüncü taraf reklam çerezi kullanılmıyor.</p>
              </div>
              <Switch aria-labelledby="cerez-pazarlama" disabled={gpc} checked={!gpc && switches.advertising} onCheckedChange={(v) => setSwitches((s) => ({ ...s, advertising: v }))} />
            </li>
          </ul>

          <button type="button" onClick={save} className="w-full rounded-md bg-secondary py-3 font-bold text-secondary-foreground transition hover:opacity-90">Tercihleri Kaydet</button>
        </DialogContent>
      </Dialog>
    </>
  );
}
