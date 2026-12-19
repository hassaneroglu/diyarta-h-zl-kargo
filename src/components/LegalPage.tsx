import type { ReactNode } from "react";
import { COMPANY, tel } from "@/lib/site";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      <h1 className="font-display text-3xl font-extrabold text-secondary md:text-4xl">{title}</h1>
      <p className="mt-2 text-xs font-semibold text-muted-foreground">Son güncelleme: 19 Aralık 2026</p>
      <p className="mt-4 leading-relaxed text-foreground">{intro}</p>
      <div className="mt-8 space-y-8">{children}</div>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-xl font-bold text-secondary">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-foreground [&_a]:font-semibold [&_a]:text-secondary [&_a]:underline [&_a]:underline-offset-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">{children}</div>
    </section>
  );
}

/** Veri sorumlusunun kimlik ve iletişim bilgileri. */
export function CompanyCard() {
  return (
    <dl className="grid gap-x-4 gap-y-2 rounded-lg border border-border bg-card p-4 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="font-semibold text-secondary">Unvan</dt><dd className="min-w-0 break-words">{COMPANY.title}</dd>
      <dt className="font-semibold text-secondary">Adres</dt><dd className="min-w-0">{COMPANY.address}</dd>
      <dt className="font-semibold text-secondary">E-posta</dt><dd className="min-w-0"><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></dd>
      <dt className="font-semibold text-secondary">Telefon</dt><dd className="min-w-0"><a href={tel(COMPANY.phone)}>{COMPANY.phone}</a></dd>
    </dl>
  );
}
