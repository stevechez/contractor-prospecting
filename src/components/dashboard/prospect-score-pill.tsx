import { cn } from "@/lib/utils";

export function ProspectScorePill({
  score,
  label,
  className,
}: {
  score: number;
  label?: string;
  className?: string;
}) {
  const scoreLabel =
    label ??
    (score >= 70
      ? "Hot"
      : score >= 40
        ? "Warm"
        : score > 0
          ? "Developing"
          : "Cold");

  const toneClass =
    score >= 70
      ? "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
      : score >= 40
        ? "border-blue-300/70 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
        : score > 0
          ? "border-slate-300/70 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300"
          : "border-border bg-muted text-muted-foreground";

  return (
    <div
      className={cn(
        "inline-flex min-w-[86px] flex-col items-center justify-center rounded-2xl border px-4 py-3 text-center shadow-sm",
        toneClass,
        className,
      )}
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-70">
        Score
      </span>
      <span className="mt-1 text-2xl font-bold leading-none tracking-tight">
        {score}
      </span>
      <span className="mt-1 text-[11px] font-semibold leading-none">
        {scoreLabel}
      </span>
    </div>
  );
}
