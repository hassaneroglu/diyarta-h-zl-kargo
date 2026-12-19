import logo from "@/assets/brand/diyartas-logo.png.asset.json";
import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return <img src={logo.url} alt="Diyartaş Kargo" width={1295} height={190} className={cn("h-auto w-56 max-w-full shrink-0 object-contain", className)} />;
}