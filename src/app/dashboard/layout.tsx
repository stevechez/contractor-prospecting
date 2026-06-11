import { logoutAction } from "@/actions/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-sm font-semibold">Contractor Prospecting OS</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>

            <nav className="flex items-center gap-3 text-sm">
              <a
                href="/dashboard"
                className="text-muted-foreground hover:text-foreground"
              >
                Dashboard
              </a>
              <a
                href="/dashboard/prospects"
                className="text-muted-foreground hover:text-foreground"
              >
                Prospects
              </a>
            </nav>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-md border px-3 py-2 text-sm hover:bg-muted"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
