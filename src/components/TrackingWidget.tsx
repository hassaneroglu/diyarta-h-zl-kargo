import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Search, Loader2 } from "lucide-react";
import { SAMPLE_IRSNO, type TrackingResult } from "@/lib/tracking";
import { trackConversion } from "@/lib/site";

/** Takip no / irsaliye no formu; sorguyu /kargo-takip sayfasına yönlendirir. */
export function TrackingForm({ initial = "", loading = false }: { initial?: string; loading?: boolean }) {
  const [code, setCode] = useState(initial);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  function run(c: string) {
    const v = c.trim().slice(0, 40);
    if (!v) return;
    setCode(v);
    trackConversion("tracking");
    // Önceki deneme hata verdiyse aynı numara yeniden sorgulanır; başarılı sonuçlar önbellekte kalır.
    const key = ["kargo-takip", v];
    const cached = queryClient.getQueryData<TrackingResult>(key);
    if ((cached && !cached.ok) || queryClient.getQueryState(key)?.status === "error") void queryClient.invalidateQueries({ queryKey: key });
    void navigate({ to: "/kargo-takip", search: { irsno: v } });
  }

  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); run(code); }} className="mt-3 flex gap-2">
        <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={40} placeholder={SAMPLE_IRSNO} aria-label="Takip veya irsaliye numarası" className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-3 text-sm uppercase text-foreground outline-hidden focus:ring-2 focus:ring-ring" />
        <button disabled={loading} className="inline-flex shrink-0 items-center gap-2 rounded-md bg-secondary px-4 font-semibold text-secondary-foreground hover:bg-secondary/90 disabled:opacity-70">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Sorgula
        </button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">Örnek: <button type="button" onClick={() => run(SAMPLE_IRSNO)} className="font-semibold underline">{SAMPLE_IRSNO}</button></p>
    </>
  );
}

export function TrackingWidget() {
  return (
    <div className="min-w-0 rounded-xl bg-card p-5 text-card-foreground shadow-elegant">
      <h2 className="font-display text-lg font-bold text-secondary">Kargo Takip</h2>
      <TrackingForm />
    </div>
  );
}
