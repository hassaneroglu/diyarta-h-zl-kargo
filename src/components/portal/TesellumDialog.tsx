import { useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Copy, Download, Loader2, Maximize2, Printer, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { usePortalExpired } from "@/hooks/use-portal-expired";
import { field, hasEvrak, isDelivered, tesellumParts, type PortalRow } from "@/lib/portal";
import { portalEvrak, portalTesellum } from "@/lib/portal-session";
import { cn } from "@/lib/utils";

export type TesellumTarget = { ref: string; takip: string; evrak: boolean };

const btn = "inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted";

function Card({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border border-border p-4", className)}>
      <h3 className="font-display text-xs font-bold tracking-wide text-primary">{title}</h3>
      {children}
    </section>
  );
}
function Fields({ items }: { items: [label: string, value: string][] }) {
  return (
    <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="font-semibold break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function EvrakPanel({ token, kodu, target }: { token: string; kodu: string; target: TesellumTarget }) {
  const [url, setUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const q = useQuery({ queryKey: ["portal-evrak", kodu, target.ref], queryFn: () => portalEvrak(token, target.ref), retry: false, staleTime: 300_000 });
  usePortalExpired(q.error);
  useEffect(() => {
    if (!q.data) return;
    const u = URL.createObjectURL(q.data);
    setUrl(u);
    return () => { URL.revokeObjectURL(u); setUrl(null); };
  }, [q.data]);
  const ext = q.data?.type === "image/png" ? "png" : "jpg";

  return (
    <Card title="TESLİMAT EVRAKI" className="no-print self-start">
      {q.isPending && <p role="status" className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Evrak yükleniyor…</p>}
      {q.isError && <p role="alert" className="mt-3 text-sm text-muted-foreground">{q.error.message}</p>}
      {url && (
        <>
          <button type="button" onClick={() => setZoom(true)} className="mt-3 block w-full overflow-hidden rounded-md border border-border">
            <img src={url} alt={`${target.takip} imzalı teslimat evrakı`} className="max-h-80 w-full object-contain" />
          </button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setZoom(true)} className={cn(btn, "justify-center")}><Maximize2 className="h-3.5 w-3.5" /> Büyüt</button>
            <a href={url} download={`teslimat-evraki-${target.takip.replace(/[^\w-]+/g, "_")}.${ext}`} className={cn(btn, "justify-center")}><Download className="h-3.5 w-3.5" /> İndir</a>
          </div>
          <Dialog open={zoom} onOpenChange={setZoom}>
            <DialogContent className="h-screen max-h-screen w-screen max-w-none rounded-none border-0 bg-black/95 p-2 sm:max-w-none sm:rounded-none">
              <DialogTitle className="sr-only">Teslimat evrakı</DialogTitle>
              <DialogDescription className="sr-only">{target.takip} numaralı gönderinin imzalı teslimat evrakı</DialogDescription>
              <img src={url} alt={`${target.takip} imzalı teslimat evrakı`} className="h-full w-full object-contain" />
            </DialogContent>
          </Dialog>
        </>
      )}
    </Card>
  );
}

/** Tesellüm fişi (Mal Teslim Belgesi) penceresi; yazdırma görünümü styles.css içindeki .print-dialog kurallarındadır. */
export function TesellumDialog({ token, kodu, target, onClose }: { token: string; kodu: string; target: TesellumTarget; onClose: () => void }) {
  const q = useQuery({ queryKey: ["portal-tesellum", kodu, target.ref], queryFn: () => portalTesellum(token, target.ref), retry: false, staleTime: 60_000 });
  usePortalExpired(q.error);
  const { head, satirlar } = tesellumParts(q.data);
  const f = (key: string) => field(head, key);
  const pair = (a: string, b: string) => `${f(a)} / ${f(b)}`;
  const takip = f("takip_no") === "-" ? target.takip : f("takip_no");
  const durum = f("durum");
  const evrak = target.evrak || hasEvrak(head);

  async function copy() {
    try { await navigator.clipboard.writeText(takip); toast.success("Takip no kopyalandı"); }
    catch { toast.error("Takip no kopyalanamadı"); }
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="print-dialog max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-5xl overflow-y-auto sm:max-w-5xl">
        <div className="no-print flex flex-wrap justify-end gap-2 pr-8">
          <button type="button" onClick={() => window.print()} disabled={!q.data} className={cn(btn, "disabled:opacity-50")}><Printer className="h-3.5 w-3.5" /> Yazdır</button>
          <button type="button" onClick={() => void copy()} className={btn}><Copy className="h-3.5 w-3.5" /> Takip No Kopyala</button>
          <button type="button" onClick={onClose} className={btn}><X className="h-3.5 w-3.5" /> Kapat</button>
        </div>
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <DialogTitle className="font-display text-2xl font-extrabold">TESELLÜM FİŞİ</DialogTitle>
            <DialogDescription>Mal Teslim Belgesi</DialogDescription>
            <p className="mt-1 text-sm font-semibold">#{takip} <span className="font-normal text-muted-foreground">· {f("tarih")}</span></p>
          </div>
          {q.data !== undefined && durum !== "-" && (
            <span className={cn("-rotate-6 rounded-md border-2 px-4 py-1.5 font-display text-sm font-extrabold uppercase tracking-widest", isDelivered(durum) ? "border-success text-success" : "border-warning text-warning-foreground")}>{durum}</span>
          )}
        </header>

        {q.isPending && <p role="status" className="flex items-center gap-3 py-10 text-sm text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin text-primary" /> Tesellüm fişi yükleniyor…</p>}
        {q.isError && (
          <div role="alert" className="rounded-lg border border-primary/40 bg-accent p-4 text-sm">
            <p className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{q.error.message}</p>
            <button type="button" onClick={() => void q.refetch()} className={cn(btn, "mt-3")}>Tekrar Dene</button>
          </div>
        )}
        {q.data !== undefined && (
          <div className={cn("fis-grid grid gap-4", evrak && "lg:grid-cols-[minmax(0,1fr)_18rem]")}>
            <div className="grid min-w-0 gap-4">
              <Card title="GENEL BİLGİLER">
                <Fields items={[
                  ["Takip No", takip], ["Gönderen Şube", f("gonderen_sube")], ["Açıklama", f("aciklama")], ["Teslim Tipi", f("teslim_tipi")],
                  ["Durum", durum], ["Teslim Tarihi", f("teslim_tarihi")], ["Teslim Saati", f("teslim_saati")], ["Teslim Alan Adı", f("teslim_adi")],
                  ["Teslim Alan Soyadı", f("teslim_soyadi")], ["Teslim Açıklaması", f("teslim_aciklama")],
                ]} />
              </Card>
              <Card title="TERMİN BİLGİLERİ">
                <Fields items={[
                  ["Müşteri Termin Tarihi", f("mus_term_tarih")], ["Termin Tarihi", f("termin_tarih")], ["Termin Gün", f("term_gun")],
                  ["Gerçekleşen Termin", f("gerc_termin")], ["Termin Farkı", f("termin_fark")],
                ]} />
              </Card>
              <div className="grid gap-4 sm:grid-cols-2">
                <Card title="GÖNDERİCİ FİRMA BİLGİLERİ">
                  <Fields items={[["Ünvan", f("gonderici_unvan")], ["İlçe / İl", pair("gonderici_ilce", "gonderici_il")], ["Şube", f("gonderen_sube")]]} />
                </Card>
                <Card title="ALICI FİRMA BİLGİLERİ">
                  <Fields items={[["Ünvan", f("alici_unvan")], ["İlçe / İl", pair("alici_ilce", "alici_il")], ["Şube", f("alici_sube")]]} />
                </Card>
              </div>
              <Card title="FİŞ / SATIR BİLGİLERİ">
                <table className="mt-3 w-full text-left text-sm">
                  <thead className="text-xs text-muted-foreground"><tr><th className="py-1.5 font-semibold">Cinsi</th><th className="py-1.5 font-semibold">Miktar</th><th className="py-1.5 font-semibold">Birim</th></tr></thead>
                  <tbody>
                    {satirlar.length === 0 && <tr><td colSpan={3} className="border-t border-border py-2 text-muted-foreground">Satır bilgisi yok.</td></tr>}
                    {satirlar.map((s: PortalRow, i) => (
                      <tr key={i} className="border-t border-border"><td className="py-1.5 font-semibold">{field(s, "cinsi")}</td><td className="py-1.5">{field(s, "miktar")}</td><td className="py-1.5">{field(s, "birim")}</td></tr>
                    ))}
                  </tbody>
                </table>
              </Card>
              <Card title="TAŞIMA BİLGİLERİ">
                <Fields items={[["İrsaliye No", f("irsaliye_no")], ["Plaka", f("irsaliye_plaka")]]} />
              </Card>
            </div>
            {evrak && <EvrakPanel token={token} kodu={kodu} target={target} />}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
