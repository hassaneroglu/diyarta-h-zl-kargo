import { useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { galleryPhotos, galleryTabs, type GalleryTab, type Photo } from "@/lib/gallery";

const route = getRouteApi("/");

export function Gallery() {
  const { galeri } = route.useSearch();
  const navigate = route.useNavigate();
  const [open, setOpen] = useState<Photo | null>(null);
  const tab: GalleryTab = galeri === "tir" || galeri === "depo" ? galeri : "tumu";
  const shown = tab === "tumu" ? galleryPhotos : galleryPhotos.filter((p) => p.category === tab);

  return (
    <section id="galeri" className="bg-muted">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-3xl font-extrabold text-secondary">Filomuz & Tesislerimiz</h2>
        <p className="mt-2 text-muted-foreground">Yollardaki araçlarımızdan ve yükleme alanlarımızdan kareler.</p>
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Galeri kategorileri">
          {galleryTabs.map((t) => (
            <button key={t.key} type="button" aria-pressed={tab === t.key}
              onClick={() => navigate({ to: ".", search: t.key === "tumu" ? {} : { galeri: t.key }, replace: true, resetScroll: false })}
              className={"rounded-full px-4 py-2 text-sm font-semibold transition " + (tab === t.key ? "bg-secondary text-secondary-foreground" : "bg-card text-secondary hover:bg-accent")}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {shown.map((p) => (
            <button key={p.n} type="button" onClick={() => setOpen(p)} aria-label={`Fotoğrafı büyüt: ${p.alt} ${p.n}`}
              className="group aspect-[4/3] overflow-hidden rounded-lg bg-card focus-visible:ring-3 focus-visible:ring-ring">
              <img src={p.thumb} alt={p.alt} loading="lazy" width={800} height={600} className="size-full object-cover transition duration-300 group-hover:scale-105" />
            </button>
          ))}
        </div>
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => { if (!o) setOpen(null); }}>
        <DialogContent className="max-w-4xl border-0 bg-secondary p-2 text-secondary-foreground">
          <DialogTitle className="sr-only">{open?.alt ?? "Fotoğraf"}</DialogTitle>
          {open && <img src={open.full} alt={open.alt} className="mx-auto max-h-[85vh] w-auto max-w-full rounded-md object-contain" />}
        </DialogContent>
      </Dialog>
    </section>
  );
}
