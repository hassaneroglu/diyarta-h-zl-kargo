import { openCookieSettings } from "@/components/CookieConsent";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ChevronLeft, ChevronRight, Columns3, Download, Eye, Image as ImageIcon, Loader2, LogOut, PackageCheck, PackageSearch, Search, Send, Settings, UserCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TesellumDialog, type TesellumTarget } from "@/components/portal/TesellumDialog";
import { usePortalExpired } from "@/hooks/use-portal-expired";
import { usePortalSettings, type PortalSettings } from "@/hooks/use-portal-settings";
import { COLUMNS, DURUMLAR, PAGE_SIZES, TIP_LABELS, cell, defaultRange, hasEvrak, isDelivered, isYmd, rowRef, toCsv, type Musteri, type PortalRow, type PortalTip } from "@/lib/portal";
import { clearPortalCache, clearSession, downloadBlob, portalSorgula, readSession } from "@/lib/portal-session";
import { cn } from "@/lib/utils";

type Sekme = PortalTip | "ayarlar";
type PortalSearch = { sekme?: Exclude<Sekme, "gonderen">; bas?: string; bit?: string; durum?: string };

export const Route = createFileRoute("/portal")({
  // Oturum tarayıcı deposunda tutulur; sayfa sunucuda çizilmez. Veriyi asıl koruyan, her istekte token isteyen API'dir.
  ssr: false,
  validateSearch: (s: Record<string, unknown>): PortalSearch => {
    const out: PortalSearch = {};
    const sekme = s["sekme"], bas = s["bas"], bit = s["bit"], durum = s["durum"];
    if (sekme === "alici" || sekme === "taahhutcu" || sekme === "ayarlar") out.sekme = sekme;
    if (isYmd(bas)) out.bas = bas;
    if (isYmd(bit)) out.bit = bit;
    if (typeof durum === "string" && DURUMLAR.some((d) => d === durum)) out.durum = durum;
    return out;
  },
  head: () => ({ meta: [
    { title: "Kurumsal Müşteri Portalı | Diyartaş Kargo" },
    { name: "description", content: "Diyartaş Kargo kurumsal müşterileri için gönderi sorgulama, tesellüm fişi ve teslimat evrakı ekranı." },
    { property: "og:title", content: "Diyartaş Kargo – Kurumsal Müşteri Portalı" },
    { property: "og:description", content: "Kurumsal müşteriler için gönderi sorgulama ekranı." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Portal,
});

const MENU: { sekme: Sekme; label: string; icon: typeof Send }[] = [
  { sekme: "gonderen", label: TIP_LABELS.gonderen, icon: Send },
  { sekme: "alici", label: TIP_LABELS.alici, icon: PackageCheck },
  { sekme: "taahhutcu", label: TIP_LABELS.taahhutcu, icon: UserCheck },
  { sekme: "ayarlar", label: "Ayarlar", icon: Settings },
];
const input = "h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-hidden focus:ring-2 focus:ring-ring";
const toolBtn = "inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50";

function Portal() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [session] = useState(readSession);
  const queryClient = useQueryClient();
  const [settings, setSettings] = usePortalSettings();
  const sekme: Sekme = search.sekme ?? "gonderen";
  const title = MENU.find((m) => m.sekme === sekme)?.label ?? "";

  function withSekme(next: Sekme): PortalSearch {
    const { sekme: _old, ...rest } = search;
    return next === "gonderen" ? rest : { ...rest, sekme: next };
  }
  function logout() {
    clearSession();
    clearPortalCache(queryClient);
    void navigate({ to: "/kurumsal-giris" });
  }
  // Oturum yoksa giriş ekranına dönülür (ssr:false rotada beforeLoad yönlendirmesi ilk yüklemede hata veriyor).
  useEffect(() => {
    if (!session) void navigate({ to: "/kurumsal-giris", replace: true });
  }, [session, navigate]);
  if (!session) return null;
  const m = session.musteri;

  return (
    <div className="min-h-screen bg-muted text-foreground lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="flex flex-col bg-secondary text-secondary-foreground lg:sticky lg:top-0 lg:h-screen">
        <div className="px-4 py-4">
          <div className="min-w-0">
            <div className="mb-2 w-fit rounded-md bg-background p-2"><BrandLogo /></div>
            <p className="text-[0.65rem] font-semibold tracking-wide opacity-75">KURUMSAL MÜŞTERİ PORTALI</p>
          </div>
        </div>
        <nav aria-label="Portal menüsü" className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {MENU.map((item) => (
            <Link key={item.sekme} to="/portal" search={withSekme(item.sekme)} aria-current={item.sekme === sekme ? "page" : undefined}
              className={cn("flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-semibold opacity-80 hover:bg-secondary-foreground/10 hover:opacity-100", item.sekme === sekme && "bg-primary text-primary-foreground opacity-100 hover:bg-primary")}>
              <item.icon className="h-4 w-4 shrink-0" /> {item.label}
            </Link>
          ))}
          <button type="button" onClick={logout} className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-semibold opacity-80 hover:bg-secondary-foreground/10 hover:opacity-100 lg:mt-auto lg:mb-3">
            <LogOut className="h-4 w-4 shrink-0" /> Çıkış Yap
          </button>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border bg-card px-4 py-3 lg:px-6">
          <h1 className="font-display text-xl font-extrabold">{title}</h1>
          <p className="text-sm font-semibold">
            <span className="text-warning">{m.subeismi || "-"}</span><span className="mx-2 text-muted-foreground">|</span>{m.adi || "-"}<span className="mx-2 text-muted-foreground">|</span>{m.kodu || "-"}
          </p>
        </header>
        <div className="p-4 lg:p-6">
          {sekme === "ayarlar"
            ? <Ayarlar musteri={m} settings={settings} onChange={setSettings} />
            : <Sorgu key={sekme} tip={sekme} token={session.token} musteri={m} search={search} onApply={(next) => void navigate({ search: { ...withSekme(sekme), ...next } })} />}
        </div>
      </div>
    </div>
  );
}

type Filters = { bas: string; bit: string; durum: string };

function Sorgu({ tip, token, musteri, search, onApply }: { tip: PortalTip; token: string; musteri: Musteri; search: PortalSearch; onApply: (f: { bas: string; bit: string; durum?: string }) => void }) {
  const def = useMemo(() => defaultRange(), []);
  const applied: Filters = { bas: search.bas ?? def.baslangic, bit: search.bit ?? def.bitis, durum: search.durum ?? "" };
  const [draft, setDraft] = useState<Filters>(applied);
  const [arama, setArama] = useState("");
  const [aranan, setAranan] = useState("");
  const [sayfa, setSayfa] = useState(1);
  const [limit, setLimit] = useState<number>(PAGE_SIZES[0]);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [target, setTarget] = useState<TesellumTarget | null>(null);

  useEffect(() => {
    const t = setTimeout(() => { setAranan(arama.trim()); setSayfa(1); }, 400);
    return () => clearTimeout(t);
  }, [arama]);

  const q = useQuery({
    queryKey: ["portal-sorgula", musteri.kodu, tip, applied.bas, applied.bit, applied.durum, aranan, sayfa, limit],
    queryFn: () => portalSorgula(token, {
      tip, baslangic: applied.bas, bitis: applied.bit, sayfa: String(sayfa), limit: String(limit),
      ...(applied.durum ? { durum: applied.durum } : {}), ...(aranan ? { arama: aranan } : {}),
    }),
    placeholderData: keepPreviousData,
    retry: false,
  });
  usePortalExpired(q.error);

  const rows = q.data?.kayitlar ?? [];
  const toplam = q.data?.toplam ?? 0;
  const pages = Math.max(1, Math.ceil(toplam / limit));
  const columns = COLUMNS.filter((c) => !hidden.has(c.id));
  const takipCol = COLUMNS[0];
  const durumCol = COLUMNS[1];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isYmd(draft.bas) || !isYmd(draft.bit)) return;
    setSayfa(1);
    if (draft.bas === applied.bas && draft.bit === applied.bit && draft.durum === applied.durum) void q.refetch();
    else onApply({ bas: draft.bas, bit: draft.bit, ...(draft.durum ? { durum: draft.durum } : {}) });
  }
  function exportCsv() {
    downloadBlob(new Blob([toCsv(columns, rows)], { type: "text/csv;charset=utf-8" }), `diyartas-${tip}-${applied.bas}_${applied.bit}.csv`);
  }
  function open(row: PortalRow) {
    const ref = rowRef(row);
    if (ref && takipCol) setTarget({ ref, takip: cell(row, takipCol), evrak: hasEvrak(row) });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Başlangıç
          <input type="date" required value={draft.bas} max={draft.bit} onChange={(e) => setDraft({ ...draft, bas: e.target.value })} className={input} />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Bitiş
          <input type="date" required value={draft.bit} min={draft.bas} onChange={(e) => setDraft({ ...draft, bit: e.target.value })} className={input} />
        </label>
        <div className="grid gap-1 text-xs font-semibold text-muted-foreground">
          <span id="durum-label">Durum</span>
          <Select value={draft.durum || "tumu"} onValueChange={(v) => setDraft({ ...draft, durum: v === "tumu" ? "" : v })}>
            <SelectTrigger aria-labelledby="durum-label" className="h-10 w-56 bg-background text-sm text-foreground"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="tumu">Tümü</SelectItem>
              {DURUMLAR.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <button className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary/90">
          {q.isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Sorgula
        </button>
      </form>

      <div className="rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-3">
          <p className="text-sm font-semibold" aria-live="polite">{rows.length} kayıt / {toplam}</p>
          <input value={arama} onChange={(e) => setArama(e.target.value)} maxLength={80} placeholder="Tabloda ara..." aria-label="Tabloda ara" className={cn(input, "ml-auto min-w-0 flex-1 sm:max-w-64")} />
          <DropdownMenu>
            <DropdownMenuTrigger className={toolBtn}><Columns3 className="h-4 w-4" /> Sütunlar</DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {COLUMNS.map((c) => (
                <DropdownMenuCheckboxItem key={c.id} checked={!hidden.has(c.id)} onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(on) => setHidden((prev) => { const next = new Set(prev); if (on) next.delete(c.id); else next.add(c.id); return next; })}>
                  {c.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" onClick={exportCsv} disabled={rows.length === 0} className={toolBtn}><Download className="h-4 w-4" /> Dışa Aktar</button>
        </div>

        {q.isError && !q.isFetching && (
          <div role="alert" className="m-3 rounded-lg border border-primary/40 bg-accent p-4 text-sm">
            <p className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{q.error.message}</p>
            <button type="button" onClick={() => void q.refetch()} className={cn(toolBtn, "mt-3")}>Tekrar Dene</button>
          </div>
        )}
        {q.isPending && (
          <p role="status" className="flex items-center gap-3 p-6 text-sm text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin text-primary" /> Sunucuya bağlanılıyor, ilk sorgu birkaç saniye sürebilir...</p>
        )}
        {q.data && rows.length === 0 && (
          <p className="flex items-center gap-3 p-6 text-sm text-muted-foreground"><PackageSearch className="h-6 w-6 text-primary" /> Bu aralıkta kayıt bulunamadı.</p>
        )}
        {rows.length > 0 && (
          <div className={cn("overflow-x-auto", q.isPlaceholderData && "opacity-60")}>
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-muted text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 font-bold">İŞLEM</th>
                  {columns.map((c) => <th key={c.id} className="px-3 py-2.5 font-bold">{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const ref = rowRef(row);
                  const takip = takipCol ? cell(row, takipCol) : "-";
                  return (
                    <tr key={ref ?? i} className="border-t border-border hover:bg-muted/60">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1">
                          <button type="button" disabled={!ref} onClick={() => open(row)} aria-label={`${takip} tesellüm fişini aç`} title="Tesellüm fişi" className="rounded-md p-1.5 text-primary hover:bg-accent disabled:opacity-40"><Eye className="h-4 w-4" /></button>
                          {hasEvrak(row) && ref && (
                            <button type="button" onClick={() => open(row)} aria-label={`${takip} teslimat evrakını aç`} title="Teslimat evrakı" className="rounded-md p-1.5 text-success hover:bg-accent"><ImageIcon className="h-4 w-4" /></button>
                          )}
                        </div>
                      </td>
                      {columns.map((c) => {
                        const v = cell(row, c);
                        return (
                          <td key={c.id} className="px-3 py-2">
                            {c === takipCol && ref ? <button type="button" onClick={() => open(row)} className="font-bold text-primary underline-offset-2 hover:underline">{v}</button>
                              : c === durumCol && v !== "-" ? <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-bold", isDelivered(v) ? "bg-success/15 text-success" : "bg-warning/15 text-warning-foreground")}>{v}</span>
                              : v}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-3 text-sm">
          <div className="flex items-center gap-2">
            <span id="limit-label" className="text-muted-foreground">Sayfa başına</span>
            <Select value={String(limit)} onValueChange={(v) => { setLimit(Number(v)); setSayfa(1); }}>
              <SelectTrigger aria-labelledby="limit-label" className="h-9 w-20 bg-background text-foreground"><SelectValue /></SelectTrigger>
              <SelectContent>{PAGE_SIZES.map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" disabled={sayfa <= 1 || q.isFetching} onClick={() => setSayfa((p) => Math.max(1, p - 1))} className={cn(toolBtn, "h-9")}><ChevronLeft className="h-4 w-4" /> Önceki</button>
            <span className="font-semibold">Sayfa {Math.min(sayfa, pages)} / {pages}</span>
            <button type="button" disabled={sayfa >= pages || q.isFetching} onClick={() => setSayfa((p) => p + 1)} className={cn(toolBtn, "h-9")}>Sonraki <ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {target && <TesellumDialog key={target.ref} token={token} kodu={musteri.kodu} target={target} onClose={() => setTarget(null)} />}
    </div>
  );
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-bold">{label}</legend>
      <div className="mt-2 inline-flex rounded-md border border-border bg-background p-1">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
            className={cn("rounded px-4 py-2 text-sm font-semibold text-muted-foreground", o.value === value && "bg-primary text-primary-foreground")}>{o.label}</button>
        ))}
      </div>
    </fieldset>
  );
}

function Ayarlar({ musteri, settings, onChange }: { musteri: Musteri; settings: PortalSettings; onChange: (s: PortalSettings) => void }) {
  return (
    <div className="grid max-w-2xl grid-cols-[minmax(0,1fr)] gap-4">
      <section className="grid gap-5 rounded-xl border border-border bg-card p-5">
        <Choice label="Tema Modu" value={settings.tema} onChange={(tema) => onChange({ ...settings, tema })} options={[{ value: "acik", label: "Açık" }, { value: "koyu", label: "Koyu" }]} />
        <Choice label="Yazı Boyutu" value={settings.yazi} onChange={(yazi) => onChange({ ...settings, yazi })} options={[{ value: "kucuk", label: "Küçük" }, { value: "orta", label: "Orta" }, { value: "buyuk", label: "Büyük" }]} />
        <p className="text-xs text-muted-foreground">Seçimleriniz bu cihazda saklanır ve yalnızca portal ekranlarında geçerlidir.</p>
        <button type="button" onClick={openCookieSettings} className="w-fit text-sm font-semibold underline underline-offset-2">Çerez Tercihleri</button>
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-bold">Hesap Bilgileri</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          {([["Müşteri Kodu", musteri.kodu], ["Firma", musteri.adi], ["Şube", musteri.subeismi], ["Dönem", musteri.donem]] as const).map(([k, v]) => (
            <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{v || "-"}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
