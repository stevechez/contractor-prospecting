import type React from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  icon: Icon = CheckCircle2,
  action,
  className,
}: {
  title: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-dashed bg-card p-10 text-center text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border bg-background/60 shadow-sm">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>

      <h2 className="mt-4 text-xl font-semibold tracking-tight">{title}</h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>

      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </section>
  );
}
