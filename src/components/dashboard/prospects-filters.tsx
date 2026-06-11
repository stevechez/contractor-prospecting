"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  prospectPriorities,
  prospectPriorityLabels,
  prospectStatuses,
  prospectStatusLabels,
} from "@/types/prospect";
import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

type ProspectsFiltersProps = {
  search?: string;
  status?: string;
  priority?: string;
};

export function ProspectsFilters({
  search = "",
  status = "all",
  priority = "all",
}: ProspectsFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function clearFilters() {
    startTransition(() => {
      router.push(pathname);
    });
  }

  const hasFilters =
    Boolean(search && search.length > 0) ||
    status !== "all" ||
    priority !== "all";

  return (
    <div className="rounded-lg border bg-background p-4">
      <div className="grid gap-3 md:grid-cols-[1fr_180px_180px_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            defaultValue={search}
            placeholder="Search company, trade, city, contact..."
            className="pl-9"
            onChange={(event) => {
              updateParam("q", event.target.value);
            }}
          />
        </div>

        <select
          value={status}
          onChange={(event) => updateParam("status", event.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All statuses</option>
          {prospectStatuses.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {prospectStatusLabels[statusOption]}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(event) => updateParam("priority", event.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All priorities</option>
          {prospectPriorities.map((priorityOption) => (
            <option key={priorityOption} value={priorityOption}>
              {prospectPriorityLabels[priorityOption]}
            </option>
          ))}
        </select>

        <Button
          type="button"
          variant="outline"
          disabled={!hasFilters || isPending}
          onClick={clearFilters}
        >
          <X className="mr-2 h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  );
}
