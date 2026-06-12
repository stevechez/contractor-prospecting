// import { createClient } from "@/lib/supabase/server";
// import { redirect } from "next/navigation";

// export default async function HomePage() {
//   const supabase = await createClient();

//   const {
//     data: { user },
//   } = await supabase.auth.getUser();

//   if (user) {
//     redirect("/dashboard");
//   }

//   redirect("/login");
// }

import Link from "next/link";

export const metadata = {
  title: "Buildrail Lead Recovery | Stop Losing Contractor Leads",
  description:
    "A practical lead recovery audit and setup for contractors losing jobs from missed calls, slow replies, messy intake, and weak follow-up.",
};

const checkoutUrl =
  process.env.NEXT_PUBLIC_LEMONSQUEEZY_LEAD_RECOVERY_CHECKOUT_URL ||
  "/lead-recovery/intake";

const includedItems = [
  "Personalized Lead Recovery Audit",
  "Missed-call text-back script",
  "First-response text and email templates",
  "Lead intake checklist",
  "Simple follow-up sequence",
  "Lead tracker setup guidance",
  "Top recommended fixes",
  "Optional setup help after the audit",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#080A0D] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-semibold tracking-tight">
            Buildrail
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/login"
              className="text-white/60 transition hover:text-white"
            >
              Login
            </Link>

            <Link
              href={checkoutUrl}
              className="rounded-xl bg-[#C9A84C] px-4 py-2 font-semibold text-black transition hover:bg-[#DDBD62]"
            >
              Start Audit
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,168,76,0.18),transparent_45%)]" />

        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
          <div className="max-w-4xl">
            <p className="mb-5 inline-flex rounded-full border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-4 py-2 text-sm font-medium text-[#E8D48B]">
              Buildrail Lead Recovery
            </p>

            <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
              Stop losing contractor leads from missed calls, slow replies, and
              messy follow-up.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">
              Most contractors do not need more leads first. They need a better
              way to capture, respond to, and follow up with the leads already
              coming in.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href={checkoutUrl}
                className="rounded-xl bg-[#C9A84C] px-6 py-3 text-center text-sm font-semibold text-black transition hover:bg-[#DDBD62]"
              >
                Start Lead Recovery Audit
              </Link>

              <a
                href="#pricing"
                className="rounded-xl border border-white/15 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
              >
                See what’s included
              </a>
            </div>

            <p className="mt-5 text-sm text-white/45">
              Built for remodelers, roofers, plumbers, electricians,
              landscapers, painters, and local service contractors.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
              The problem
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Leads are expensive. Lost follow-up is even more expensive.
            </h2>
          </div>

          <div className="space-y-5 text-base leading-8 text-white/70">
            <p>
              A homeowner calls while you are on a job. A form submission sits
              overnight. A Google lead gets a slow reply. A voicemail gives no
              clear next step.
            </p>

            <p>
              Buildrail reviews the places where contractor leads quietly slip
              through the cracks and gives you a practical recovery plan:
              scripts, intake questions, follow-up steps, and a cleaner process.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
              What Buildrail checks
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              The audit focuses on the parts of your lead flow that affect
              booked estimates.
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              "Missed-call handling",
              "Website/contact form response",
              "Google Business follow-up",
              "Estimate request process",
              "Lead intake consistency",
              "Follow-up timing",
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/10 bg-black/30 p-6"
              >
                <p className="font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
              Lead Recovery Audit
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              A practical report and response system for contractors.
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-8 text-white/70">
              Start with an audit. After checkout, you’ll complete a short
              intake form so I can review your business, current lead flow, and
              follow-up process.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {includedItems.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm text-white/75"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#C9A84C]/25 bg-[#C9A84C]/10 p-6 shadow-2xl shadow-black/20">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#E8D48B]">
              Starter offer
            </p>

            <h3 className="mt-4 text-2xl font-semibold">Lead Recovery Audit</h3>

            <p className="mt-3 text-sm leading-7 text-white/65">
              A practical review of your lead response process with the first
              fixes to make.
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-5">
              <p className="text-sm text-white/50">Launch price</p>
              <p className="mt-2 text-5xl font-semibold">$147</p>
              <p className="mt-3 text-sm leading-6 text-white/55">
                Optional done-with-you setup available after the audit.
              </p>
            </div>

            <Link
              href={checkoutUrl}
              className="mt-6 block rounded-xl bg-[#C9A84C] px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-[#DDBD62]"
            >
              Start Lead Recovery Audit
            </Link>

            <p className="mt-4 text-center text-xs leading-5 text-white/45">
              After checkout, you’ll be sent to the intake form.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
              How it works
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              From checkout to audit in a simple flow.
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {[
              {
                step: "01",
                title: "Checkout",
                body: "Start the Lead Recovery Audit through Lemon Squeezy.",
              },
              {
                step: "02",
                title: "Intake",
                body: "Share details about your business and current lead process.",
              },
              {
                step: "03",
                title: "Review",
                body: "I review your lead flow and prepare your report.",
              },
              {
                step: "04",
                title: "Report",
                body: "You receive a practical report and recommended next steps.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-black/30 p-6"
              >
                <p className="text-sm font-semibold text-[#C9A84C]">
                  {item.step}
                </p>
                <h3 className="mt-5 text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center sm:p-10">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to stop letting warm leads slip away?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-white/65">
            Start with a practical Lead Recovery Audit and get a clearer plan
            for missed calls, fast replies, intake, and follow-up.
          </p>

          <Link
            href={checkoutUrl}
            className="mt-8 inline-flex rounded-xl bg-[#C9A84C] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#DDBD62]"
          >
            Start Lead Recovery Audit
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Buildrail Lead Recovery</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-white">
              Login
            </Link>
            <Link href="/signup" className="hover:text-white">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
