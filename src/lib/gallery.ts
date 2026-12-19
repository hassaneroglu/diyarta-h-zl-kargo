type Pointer = { url: string };
const files = import.meta.glob<Pointer>("../assets/gallery/*.asset.json", { eager: true, import: "default" });
const url = (name: string) => files[`../assets/gallery/${name}.jpg.asset.json`]?.url ?? "";
const pad = (n: number) => String(n).padStart(2, "0");

export type GalleryCategory = "tir" | "depo";
export type Photo = { n: number; category: GalleryCategory; alt: string; thumb: string; full: string };

const DEPO = new Set([9, 11, 15, 17]);
export const photo = (n: number): Photo => {
  const category: GalleryCategory = DEPO.has(n) ? "depo" : "tir";
  return {
    n, category,
    alt: category === "depo" ? "Diyartaş Kargo yükleme alanı ve deposu" : "Diyartaş Kargo tır filosu",
    thumb: url(`foto-${pad(n)}-kucuk`), full: url(`foto-${pad(n)}`),
  };
};
export const galleryPhotos: Photo[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 15, 16, 17, 18].map(photo);
export const galleryTabs = [
  { key: "tumu", label: "Tümü" },
  { key: "tir", label: "Tır Filomuz" },
  { key: "depo", label: "Yükleme & Depo" },
] as const;
export type GalleryTab = (typeof galleryTabs)[number]["key"];
