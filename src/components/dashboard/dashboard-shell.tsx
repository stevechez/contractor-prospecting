"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Target,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Prospects",
    href: "/dashboard/prospects",
    icon: Target,
  },
  {
    label: "Intakes",
    href: "/dashboard/intakes",
    icon: Inbox,
  },
];

export function DashboardShell({
  userEmail,
  children,
  signOutAction,
}: {
  userEmail: string | null | undefined;
  children: React.ReactNode;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 border-r bg-card/80 backdrop-blur-xl lg:block">
          <div className="flex h-full flex-col">
            <div className="border-b px-6 py-6">
              <Link href="/dashboard" className="group block">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border bg-primary text-primary-foreground shadow-sm">
                    <BarChart3 className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-lg font-semibold tracking-tight">
                      Buildrail
                    </p>
                    <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
                      Prospecting OS
                    </p>
                  </div>
                </div>
              </Link>
            </div>

            <nav className="flex-1 space-y-1 px-4 py-5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t p-4">
              <div className="rounded-2xl border bg-background/50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                    {userEmail?.charAt(0).toUpperCase() ?? "U"}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">Operator</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {userEmail}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <ThemeToggle />

                  <form action={signOutAction} className="flex-1">
                    <button
                      type="submit"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border bg-card px-3 text-sm font-medium shadow-sm transition hover:bg-muted"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile / Tablet Topbar */}
          <header className="sticky top-0 z-30 hidden border-b bg-background/80 backdrop-blur-xl lg:block">
            <div className="flex h-20 items-center justify-between px-4">
              <Link href="/dashboard" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border bg-primary text-primary-foreground">
                  <BarChart3 className="h-5 w-5" />
                </div>

                <div>
                  <p className="font-semibold leading-none">Buildrail</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Prospecting OS
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <ThemeToggle />

                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center rounded-xl border bg-card px-3 text-sm font-medium shadow-sm transition hover:bg-muted"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            </div>
            <nav className="flex gap-2 overflow-x-auto px-4 pb-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </header>

          {/* Desktop Topbar */}
          <header className="sticky top-0 z-30 hidden border-b bg-background/75 backdrop-blur-xl lg:block">
            <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-8">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Contractor growth command center
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Audits • report views • follow-ups • next actions
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/lead-recovery"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border bg-card px-4 text-sm font-medium shadow-sm transition hover:bg-muted"
                >
                  <ClipboardList className="h-4 w-4" />
                  Lead Recovery
                </Link>

                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 overflow-x-hidden">{children}</main>
        </div>
      </div>
    </div>
  );
}
