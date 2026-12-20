import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2, PackageSearch, Ban, PackageCheck, Truck, MapPin } from "lucide-react";
import { TrackingForm } from "@/components/TrackingWidget";
import { CallButton } from "@/components/SiteChrome";
import { lookupKargo } from "@/lib/tracking.functions";
import { trackingError, type Kargo, type TrackingResult } from "@/lib/tracking";

export const Route = createFileRoute("/kargo-takip")({
  validateSearch: (search: Record<string, unknown>): { irsno?: string } => {
    const v = search["irsno"];
    const s = typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";
    return s ? { irsno: s.slice(0, 40) } : {};
  },
  head: () => ({ meta: [
    { title: "Kargo Takip | Diyartaş Kargo" },
    { name: "description", content: "İrsaliye veya takip numaranızla Diyartaş Kargo gönderinizin özetini ve durum zaman çizelgesini görüntüleyin." },
    { property: "og:title", content: "Diyartaş Kargo – Kargo Takip" },
    { property: "og:description", content: "İrsaliye numaranızla gönderinizin durumunu anında öğrenin." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: KargoTakip,
});

const summaryFields: { key: Exclude<keyof Kargo, "iptal" | "durum_metni">; label: string }[] = [
  { key: "tasirno", label: "Taşıma İrsaliye No" },
  { key: "irsno", label: "İrsaliye No" },
  { key: "tarih", label: "Tarih" },
  { key: "gonderen_sube", label: "Gönderen Şube" },
  { key: "alici_sube", label: "Alıcı Şube" },
  { key: "hat_adi", label: "Hat" },
  { key: "plaka", label: "Plaka" },
  { key: "toplamkg", label: "Toplam Kg" },
  { key: "ToplamDesi", label: "Toplam Desi" },
];

function KargoTakip() {
  const { irsno } = Route.useSearch();
  const lookup = useServerFn(lookupKargo);
  const q = useQuery({
    queryKey: ["kargo-takip", irsno ?? ""],
    queryFn: () => lookup({ data: { irsno: irsno ?? "" } }),
    enabled: Boolean(irsno),
    retry: false,
    staleTime: (query) => (query.state.data?.ok ? 60_000 : 0),
  });
  const result: TrackingResult | undefined = q.isError ? trackingError(502) : q.data;

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-4xl font-extrabold text-secondary">Kargo Takip</h1>
      <p className="mt-2 text-muted-foreground">İrsaliye veya takip numaranızı yazın, gönderinizin güncel durumunu görün.</p>
      <div className="mt-6 rounded-xl border border-border bg-card p-5 shadow-elegant">
        <TrackingForm key={irsno ?? ""} initial={irsno ?? ""} loading={q.isFetching} />
      </div>

      {q.isFetching && (
        <div role="status" className="mt-6 flex items-center gap-4 rounded-xl border border-border bg-muted p-5">
          <Loader2 className="h-8 w-8 shrink-0 animate-spin text-primary" />
          <div>
            <p className="font-semibold text-secondary">Sunucuya bağlanılıyor, ilk sorgu birkaç saniye sürebilir...</p>
            <p className="mt-1 text-sm text-muted-foreground">Lütfen sayfayı kapatmayın; sonuç hazır olduğunda burada görünecek.</p>
          </div>
        </div>
      )}

      {!q.isFetching && !irsno && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">
          <PackageSearch className="h-6 w-6 shrink-0 text-primary" /> Sorgulamak için yukarıya irsaliye numaranızı yazın.
        </div>
      )}

      {!q.isFetching && result && !result.ok && (
        <div role="alert" className="mt-6 rounded-xl border border-primary/40 bg-accent p-5">
          <p className="flex items-start gap-2 font-semibold text-secondary"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{result.message}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => void q.refetch()} className="rounded-md bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary/90">Tekrar Dene</button>
            <CallButton className="py-2.5 text-sm" />
          </div>
        </div>
      )}

      {!q.isFetching && result?.ok && <Result kargo={result.kargo} />}
    </section>
  );
}

function Result({ kargo }: { kargo: Kargo }) {
  const steps = [
    { title: "Kabul / Çıkış", icon: PackageCheck, detail: kargo.gonderen_sube, extra: kargo.tarih },
    { title: "Transfer / Araçta", icon: Truck, detail: kargo.hat_adi, extra: kargo.plaka !== "-" ? `Plaka: ${kargo.plaka}` : null },
    { title: "Varış / Teslimat", icon: MapPin, detail: kargo.alici_sube, extra: kargo.durum_metni },
  ];
  return (
    <div className="mt-6 space-y-6">
      {kargo.iptal && (
        <div role="alert" className="flex items-center gap-3 rounded-xl bg-destructive p-4 font-display text-lg font-extrabold text-destructive-foreground">
          <Ban className="h-6 w-6 shrink-0" /> İptal Edildi
          <span className="font-sans text-sm font-normal">Bu gönderi iptal edilmiştir. Ayrıntı için şubenizi arayın.</span>
        </div>
      )}
      <article className="overflow-hidden rounded-xl border border-border bg-card">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-secondary px-5 py-4 text-secondary-foreground">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider opacity-80">Kargo Özeti</p>
            <p className="truncate font-display text-xl font-extrabold">{kargo.irsno}</p>
          </div>
          <span className={"rounded-full px-3 py-1.5 text-xs font-bold " + (kargo.iptal ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground")}>
            {kargo.iptal ? "İptal Edildi" : kargo.durum_metni}
          </span>
        </header>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-dashed border-border p-5 md:grid-cols-3">
          {summaryFields.map((f) => (
            <div key={f.key} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{f.label}</dt>
              <dd className="break-words font-semibold text-secondary">{kargo[f.key]}</dd>
            </div>
          ))}
        </dl>
        <div className="px-5 py-4">
          <p className="text-xs text-muted-foreground">Durum</p>
          <p className="font-semibold text-secondary">{kargo.durum_metni}</p>
        </div>
      </article>

      <article className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-display text-xl font-bold text-secondary">Kargo Durum Zaman Çizelgesi</h2>
        <ol className="mt-6" aria-label="Kargo durum aşamaları">
          {steps.map((step, i) => (
            <li key={step.title} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 pb-6 last:pb-0">
              {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-10 bottom-0 left-5 border-l-2 border-border" />}
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
                <step.icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <div className="min-w-0 pt-1">
                <h3 className="font-display font-bold text-secondary">{step.title}</h3>
                <p className="mt-1 break-words text-sm font-semibold text-secondary">{step.detail}</p>
                {step.extra && <p className="mt-1 break-words text-sm text-muted-foreground">{step.extra}</p>}
                {i === 2 && kargo.iptal && <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground"><Ban aria-hidden="true" className="h-3.5 w-3.5" />İptal</span>}
              </div>
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}
