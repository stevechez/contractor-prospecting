import type React from "react";
import { cn } from "@/lib/utils";

export function ReportSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-3xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6 md:p-8",
        className,
      )}
    >
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>

        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {children}
    </section>
  );
}
