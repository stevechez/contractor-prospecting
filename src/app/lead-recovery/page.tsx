import Link from "next/link";

export const metadata = {
  title: "Buildrail Lead Recovery | Contractor Lead Recovery Audit",
  description:
    "A practical lead recovery audit for contractors who want to stop losing jobs from missed calls, slow replies, weak intake, and poor follow-up.",
};

const auditChecks = [
  "Missed-call handling",
  "Website/contact form response",
  "Google Business follow-up",
  "Estimate request process",
  "Lead intake consistency",
  "Follow-up timing",
  "Trust signals and conversion friction",
];

const deliverables = [
  {
    title: "Personalized Lead Recovery Report",
    body: "A practical report showing where leads may be slipping through the cracks and what to fix first.",
  },
  {
    title: "Missed-Call Text-Back Script",
    body: "A copy-paste message you can send quickly after missing a call.",
  },
  {
    title: "First-Response Templates",
    body: "Simple text and email templates for new estimate requests, form submissions, and Google leads.",
  },
  {
    title: "Lead Intake Checklist",
    body: "The key questions to collect before booking or preparing an estimate.",
  },
  {
    title: "Follow-Up Sequence",
    body: "Simple Day 0, Day 1, Day 3, and Day 7 follow-ups for leads who go quiet.",
  },
  {
    title: "Top Recommended Fixes",
    body: "A prioritized list of the highest-impact changes to tighten your lead response process.",
  },
];

const steps = [
  {
    step: "01",
    title: "Submit your business",
    body: "Share a few details about your trade, service area, website, Google profile, and how leads are handled today.",
  },
  {
    step: "02",
    title: "I review your lead flow",
    body: "I look for missed-call gaps, slow-response risks, weak intake points, website friction, and follow-up opportunities.",
  },
  {
    step: "03",
    title: "You receive the report",
    body: "You get a practical recovery plan you can use yourself or get help implementing.",
  },
];

export default function LeadRecoveryPage() {
  return (
    <main className="min-h-screen bg-[#080A0D] text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,168,76,0.16),transparent_45%)]" />

        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex rounded-full border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-4 py-2 text-sm font-medium text-[#E8D48B]">
              Buildrail Lead Recovery
            </p>

            <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
              Stop losing contractor leads to missed calls and slow follow-up.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">
              Most contractors do not need more leads first. They need a better
              way to capture, respond to, and follow up with the leads already
              coming in.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/lead-recovery/intake"
                className="rounded-xl bg-[#C9A84C] px-6 py-3 text-center text-sm font-semibold text-black transition hover:bg-[#DDBD62]"
              >
                Get My Lead Recovery Audit
              </Link>

              <a
                href="#what-you-get"
                className="rounded-xl border border-white/15 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
              >
                See what’s included
              </a>
            </div>

            <p className="mt-5 text-sm text-white/45">
              Built for contractors, remodelers, roofers, plumbers,
              electricians, landscapers, painters, and local service businesses.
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
              Small response gaps quietly cost contractors booked estimates.
            </h2>
          </div>

          <div className="space-y-5 text-base leading-8 text-white/70">
            <p>
              A homeowner calls while you are on a job. A form submission sits
              overnight. A Google lead gets a slow reply. A voicemail has no
              clear next step. These little gaps can turn warm prospects into
              lost jobs.
            </p>

            <p>
              The Buildrail Lead Recovery Audit reviews your current lead flow
              and shows where potential jobs may be slipping through the cracks.
              The goal is not more software. The goal is a cleaner, faster, more
              reliable response process.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
              What the audit checks
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              A focused review of the places leads usually leak.
            </h2>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {auditChecks.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/10 bg-black/30 px-5 py-4"
              >
                <p className="text-sm font-medium text-white/80">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="what-you-get" className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
            What you receive
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            A practical lead recovery plan your business can use immediately.
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {deliverables.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>

              <p className="mt-3 text-sm leading-7 text-white/65">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
              How it works
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Simple, practical, and built around your current process.
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-black/30 p-6"
              >
                <div className="text-sm font-semibold text-[#C9A84C]">
                  {item.step}
                </div>

                <h3 className="mt-5 text-xl font-semibold">{item.title}</h3>

                <p className="mt-3 text-sm leading-7 text-white/65">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0D1117]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="rounded-3xl border border-[#C9A84C]/25 bg-[#C9A84C]/10 p-8 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#E8D48B]">
                  Lead recovery audit
                </p>

                <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Find the leaks. Fix the first response. Follow up better.
                </h2>

                <p className="mt-5 max-w-2xl text-base leading-8 text-white/75">
                  Submit your business and I’ll review where leads may be
                  slipping away through missed calls, slow replies, unclear
                  intake, weak follow-up, or website friction.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/30 p-6">
                <p className="text-sm font-semibold text-[#E8D48B]">
                  Good first step
                </p>

                <h3 className="mt-2 text-2xl font-semibold">
                  Request your audit
                </h3>

                <p className="mt-3 text-sm leading-6 text-white/60">
                  Most audits are reviewed within 1–2 business days. If you want
                  help setting up the scripts, tracker, and follow-up process,
                  that can be handled after the report.
                </p>

                <Link
                  href="/lead-recovery/intake"
                  className="mt-6 block rounded-xl bg-[#C9A84C] px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-[#DDBD62]"
                >
                  Get My Lead Recovery Audit
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Buildrail Lead Recovery</p>
          <p>Practical lead systems for local contractors.</p>
        </div>
      </footer>
    </main>
  );
}
