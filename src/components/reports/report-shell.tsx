import Link from "next/link";
import type React from "react";
import { ArrowLeft, Building2 } from "lucide-react";

export function ReportShell({
  children,
  title,
  subtitle,
  eyebrow = "Lead Recovery Report",
  backHref,
  backLabel = "Back",
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  eyebrow?: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-12">
        {backHref ? (
          <Link
            href={backHref}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        ) : null}

        <section className="overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-sm">
          <div className="relative p-6 md:p-10">
            <div className="pointer-events-none absolute right-0 top-0 h-52 w-52 rounded-full bg-primary/10 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="relative">
              <div className="inline-flex items-center rounded-full border bg-background/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground shadow-sm">
                <Building2 className="mr-2 h-3.5 w-3.5" />
                {eyebrow}
              </div>

              <h1 className="mt-5 max-w-3xl break-words text-3xl font-bold tracking-tight md:text-5xl">
                {title}
              </h1>

              {subtitle ? (
                <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <div className="mt-8 space-y-6">{children}</div>
      </div>
    </main>
  );
}
