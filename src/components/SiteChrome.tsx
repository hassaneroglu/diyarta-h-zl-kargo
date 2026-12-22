import { Link } from "@tanstack/react-router";
import { Phone, MessageCircle } from "lucide-react";
import { openCookieSettings } from "@/components/CookieConsent";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";
import { MAIN_PHONE, tel, wa, trackConversion } from "@/lib/site";

export function CallButton({ className = "", phone = MAIN_PHONE, label }: { className?: string; phone?: string; label?: string }) {
  return (
    <a href={tel(phone)} onClick={() => trackConversion("call")} className={cn("inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:bg-primary/90", className)}>
      <Phone className="h-4 w-4" /> {label ?? phone}
    </a>
  );
}
export function WhatsAppButton({ className = "", num, label = "WhatsApp ile Teklif" }: { className?: string; num?: string; label?: string }) {
  return (
    <a href={wa(undefined, num)} target="_blank" rel="noopener" onClick={() => trackConversion("whatsapp")} className={cn("inline-flex items-center justify-center gap-2 rounded-md bg-whatsapp px-5 py-3 font-semibold text-whatsapp-foreground transition hover:opacity-90", className)}>
      <MessageCircle className="h-4 w-4" /> {label}
    </a>
  );
}

const nav = [
  { to: "/", label: "Ana Sayfa" },
  { to: "/hizmetler", label: "Hizmetlerimiz" },
  { to: "/kargo-takip", label: "Kargo Takip" },
  { to: "/subeler", label: "Şubeler & İletişim" },
  { to: "/kurumsal-giris", label: "Kurumsal Giriş" },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <BrandLogo />
        </Link>
        <nav className="hidden gap-5 lg:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="text-sm font-semibold text-muted-foreground hover:text-secondary" activeProps={{ className: "text-secondary" }}>{n.label}</Link>
          ))}
        </nav>
        <CallButton className="hidden py-2 text-sm sm:inline-flex" />
      </div>
      <nav className="flex gap-5 overflow-x-auto whitespace-nowrap border-t border-border px-4 py-2 text-xs font-semibold lg:hidden">
        {nav.map((n) => <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="text-muted-foreground" activeProps={{ className: "text-primary" }}>{n.label}</Link>)}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-secondary pb-24 pt-12 text-secondary-foreground md:pb-12">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-3">
        <div>
          <div className="w-fit rounded-md bg-background p-3"><BrandLogo /></div>
          <p className="mt-2 text-sm opacity-80">75 yılı aşkın tecrübeyle İstanbul – Diyarbakır ve tüm Güneydoğu'ya güvenilir taşımacılık.</p>
        </div>
        <div className="text-sm opacity-90">
          <p className="font-semibold">Hızlı İletişim</p>
          <p className="mt-2">Ana İletişim: <a href={tel(MAIN_PHONE)} onClick={() => trackConversion("call")} className="hover:underline">{MAIN_PHONE}</a></p>
          <p>Diyarbakır: 0412 251 04 04</p><p>İstanbul Avrupa: 0212 693 03 21</p><p>İstanbul Anadolu: 0538 242 41 18</p><p>Şanlıurfa: <a href={tel("0542 447 54 39")} onClick={() => trackConversion("call")} className="hover:underline">0542 447 54 39</a> / <a href={tel("0541 312 91 90")} onClick={() => trackConversion("call")} className="hover:underline">0541 312 91 90</a></p>
        </div>
        <div className="text-sm opacity-80">
          <p><a href="https://diyartaskargo.com.tr" className="hover:underline">diyartaskargo.com.tr</a></p>
          <p><a href="mailto:info@diyartaskargo.com.tr" className="hover:underline">info@diyartaskargo.com.tr</a></p>
          <p className="mt-2">© {new Date().getFullYear()} Diyartaş Kargo. Tüm hakları saklıdır.</p>
        </div>
      </div>
      <nav aria-label="Yasal bağlantılar" className="mx-auto mt-8 flex max-w-6xl flex-wrap gap-x-6 gap-y-2 border-t border-secondary-foreground/20 px-4 pt-6 text-sm">
        <Link to="/cerez-politikasi" className="underline-offset-4 hover:underline">Çerez Politikası</Link>
        <Link to="/kvkk-aydinlatma" className="underline-offset-4 hover:underline">KVKK Aydınlatma Metni</Link>
        <button type="button" onClick={openCookieSettings} className="underline-offset-4 hover:underline">Çerez Tercihleri</button>
      </nav>
    </footer>
  );
}

/** Mobilde sabit arama / WhatsApp çubuğu — reklam trafiğini doğrudan aramaya çevirir. */
export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-2 border-t border-border bg-background p-2 shadow-lg md:hidden">
      <CallButton label="Hemen Ara" />
      <WhatsAppButton label="WhatsApp" />
    </div>
  );
}
