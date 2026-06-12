import Link from "next/link";

export const metadata = {
  title: "Audit Request Received | Buildrail Lead Recovery",
  description: "Your Buildrail Lead Recovery Audit request has been received.",
};

export default function LeadRecoveryThanksPage() {
  return (
    <main className="min-h-screen bg-[#080A0D] text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,168,76,0.16),transparent_45%)]" />

        <div className="relative mx-auto flex min-h-screen max-w-4xl items-center px-6 py-20">
          <div className="w-full">
            <Link
              href="/lead-recovery"
              className="text-sm font-medium text-[#E8D48B] hover:text-[#C9A84C]"
            >
              ← Back to Lead Recovery
            </Link>

            <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/20 sm:p-10">
              <p className="mb-4 inline-flex rounded-full border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-4 py-2 text-sm font-medium text-[#E8D48B]">
                Request received
              </p>

              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Your audit request is in.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-white/70">
                I’ll review your lead flow and look for missed-call, follow-up,
                intake, and conversion gaps. If anything is unclear, I may reach
                out for one quick clarification.
              </p>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                  <p className="text-sm font-semibold text-[#E8D48B]">Step 1</p>
                  <h2 className="mt-3 font-semibold">Review</h2>
                  <p className="mt-2 text-sm leading-6 text-white/60">
                    I review your website, Google presence, intake, missed-call
                    process, and follow-up habits.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                  <p className="text-sm font-semibold text-[#E8D48B]">Step 2</p>
                  <h2 className="mt-3 font-semibold">Report</h2>
                  <p className="mt-2 text-sm leading-6 text-white/60">
                    You receive a practical Lead Recovery Audit showing the
                    biggest leaks and what to fix first.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                  <p className="text-sm font-semibold text-[#E8D48B]">Step 3</p>
                  <h2 className="mt-3 font-semibold">Next move</h2>
                  <p className="mt-2 text-sm leading-6 text-white/60">
                    You can implement the fixes yourself or ask for help setting
                    up scripts, tracking, and follow-up.
                  </p>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-[#C9A84C]/25 bg-[#C9A84C]/10 p-6">
                <h2 className="text-xl font-semibold">Next step</h2>

                <p className="mt-3 text-sm leading-7 text-white/70">
                  Watch your email for your Lead Recovery Audit. Most audits are
                  reviewed within 1–2 business days.
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/lead-recovery"
                  className="rounded-xl border border-white/15 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Back to Lead Recovery
                </Link>

                <Link
                  href="/"
                  className="rounded-xl bg-[#C9A84C] px-6 py-3 text-center text-sm font-semibold text-black transition hover:bg-[#DDBD62]"
                >
                  Return Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
