import { useState } from "react";
import { Search, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { trackingProvider, SAMPLE_CODES, type TrackingResult } from "@/lib/tracking";
import { trackConversion } from "@/lib/site";

export function TrackingWidget() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingResult | null | undefined>(undefined);

  async function run(c: string) {
    const v = c.trim().slice(0, 30);
    if (!v) return;
    setCode(v); setLoading(true);
    trackConversion("tracking");
    setResult(await trackingProvider.lookup(v));
    setLoading(false);
  }

  return (
    <div className="rounded-xl bg-card p-5 text-card-foreground shadow-elegant">
      <h2 className="font-display text-lg font-bold text-secondary">Kargo Takip</h2>
      <form onSubmit={(e) => { e.preventDefault(); run(code); }} className="mt-3 flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={30} placeholder="Takip no veya irsaliye no" aria-label="Takip numarası" className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-3 text-sm uppercase outline-none focus:ring-2 focus:ring-ring" />
        <button disabled={loading} className="inline-flex items-center gap-2 rounded-md bg-secondary px-4 font-semibold text-secondary-foreground hover:bg-secondary/90">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Sorgula
        </button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">Örnek: {SAMPLE_CODES.map((c) => <button key={c} type="button" onClick={() => run(c)} className="mr-2 underline">{c}</button>)}</p>
      {result === null && <p className="mt-4 rounded-md bg-muted p-3 text-sm">Bu numaraya ait gönderi bulunamadı. Lütfen numarayı kontrol edin veya şubemizi arayın.</p>}
      {result && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted p-3 text-sm">
            <span><b>{result.code}</b> · {result.cargoType} · {result.pieces} parça</span>
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{result.status}</span>
          </div>
          <p className="text-sm text-muted-foreground">{result.from} → {result.to}</p>
          <ol className="space-y-2">
            {result.steps.map((s) => (
              <li key={s.label} className="flex items-start gap-3 text-sm">
                {s.done ? <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" /> : <Circle className="mt-0.5 h-4 w-4 text-muted-foreground" />}
                <div className={s.done ? "" : "text-muted-foreground"}><p className="font-semibold">{s.label}</p><p className="text-xs">{s.location} · {s.date}</p></div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
