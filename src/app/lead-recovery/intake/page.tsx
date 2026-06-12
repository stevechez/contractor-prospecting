"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const leadSourceOptions = [
  "Phone calls direct",
  "Google Business Profile",
  "Website contact form",
  "Thumbtack",
  "Yelp",
  "Angi / HomeAdvisor",
  "Referrals from past clients",
  "Facebook / Instagram messages",
  "Text messages",
  "Email",
  "Other",
];

type FormState = {
  business_name: string;
  contact_name: string;
  role: string;
  email: string;
  phone: string;
  service_area: string;
  top_services: string;
  years_in_business: string;
  website_url: string;
  google_business_profile_url: string;
  licensed_insured: string;
  lead_sources: string[];
  leads_per_week: string;
  average_job_value: string;
  missed_call_process: string;
  voicemail_message: string;
  response_speed: string;
  uses_saved_replies: string;
  lead_tracking_method: string;
  follows_up: string;
  follow_up_method: string;
  sends_estimate_reminders: string;
  review_request_process: string;
  biggest_frustration: string;
  desired_job_type: string;
  known_process_issues: string;
  company_website_confirm: string;
};

const initialFormState: FormState = {
  business_name: "",
  contact_name: "",
  role: "",
  email: "",
  phone: "",
  service_area: "",
  top_services: "",
  years_in_business: "",
  website_url: "",
  google_business_profile_url: "",
  licensed_insured: "",
  lead_sources: [],
  leads_per_week: "",
  average_job_value: "",
  missed_call_process: "",
  voicemail_message: "",
  response_speed: "",
  uses_saved_replies: "",
  lead_tracking_method: "",
  follows_up: "",
  follow_up_method: "",
  sends_estimate_reminders: "",
  review_request_process: "",
  biggest_frustration: "",
  desired_job_type: "",
  known_process_issues: "",
  company_website_confirm: "",
};

export default function LeadRecoveryIntakePage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const canSubmit = useMemo(() => {
    return Boolean(
      form.business_name.trim() &&
      form.contact_name.trim() &&
      form.email.trim() &&
      form.service_area.trim() &&
      form.top_services.trim() &&
      form.lead_sources.length > 0 &&
      form.response_speed.trim() &&
      form.missed_call_process.trim() &&
      form.biggest_frustration.trim(),
    );
  }, [form]);

  function updateField<K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function toggleLeadSource(source: string) {
    setForm((current) => {
      const exists = current.lead_sources.includes(source);

      return {
        ...current,
        lead_sources: exists
          ? current.lead_sources.filter((item) => item !== source)
          : [...current.lead_sources, source],
      };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!canSubmit) {
      setErrorMessage("Please complete the required fields before submitting.");
      return;
    }

    // Honeypot spam trap. Real users should never fill this.
    if (form.company_website_confirm.trim()) {
      router.push("/lead-recovery/thanks");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      business_name: form.business_name.trim(),
      contact_name: form.contact_name.trim(),
      role: form.role.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),

      service_area: form.service_area.trim(),
      top_services: form.top_services.trim(),
      years_in_business: form.years_in_business.trim(),
      website_url: form.website_url.trim(),
      google_business_profile_url: form.google_business_profile_url.trim(),
      licensed_insured: form.licensed_insured,

      lead_sources: form.lead_sources,
      leads_per_week: form.leads_per_week.trim(),
      average_job_value: form.average_job_value.trim(),

      missed_call_process: form.missed_call_process.trim(),
      voicemail_message: form.voicemail_message.trim(),
      response_speed: form.response_speed,
      uses_saved_replies: form.uses_saved_replies,
      lead_tracking_method: form.lead_tracking_method,

      follows_up: form.follows_up,
      follow_up_method: form.follow_up_method.trim(),
      sends_estimate_reminders: form.sends_estimate_reminders,
      review_request_process: form.review_request_process.trim(),

      biggest_frustration: form.biggest_frustration.trim(),
      desired_job_type: form.desired_job_type.trim(),
      known_process_issues: form.known_process_issues.trim(),

      status: "new",
    };

    const { error } = await supabase
      .from("lead_recovery_intakes")
      .insert(payload);

    setIsSubmitting(false);

    if (error) {
      console.error("Lead recovery intake error:", error);
      setErrorMessage(
        "Something went wrong while submitting the intake. Please try again.",
      );
      return;
    }

    router.push("/lead-recovery/thanks");
  }

  return (
    <main className="min-h-screen bg-[#080A0D] text-white">
      <section className="border-b border-white/10 bg-[radial-gradient(circle_at_top,rgba(201,168,76,0.14),transparent_42%)]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <Link
            href="/lead-recovery"
            className="text-sm font-medium text-[#E8D48B] hover:text-[#C9A84C]"
          >
            ← Back to Lead Recovery
          </Link>

          <div className="mt-10 max-w-3xl">
            <p className="mb-4 inline-flex rounded-full border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-4 py-2 text-sm font-medium text-[#E8D48B]">
              Contractor Lead Recovery Audit
            </p>

            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Request Your Lead Recovery Audit
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-white/70">
              Share a few details about your business and current lead flow.
              I’ll review where leads may be slipping through the cracks and
              send back a practical recovery plan.
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/50">
              This usually takes 5–7 minutes. Required fields are marked with an
              asterisk.
            </p>
          </div>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="mx-auto grid max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[1fr_360px]"
      >
        {/* Honeypot */}
        <div className="hidden" aria-hidden="true">
          <label>
            Company website confirm
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.company_website_confirm}
              onChange={(event) =>
                updateField("company_website_confirm", event.target.value)
              }
            />
          </label>
        </div>

        <div>
          <FormSection
            eyebrow="Step 1"
            title="Business Details"
            description="Start with the basic information needed to review your lead flow."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput
                label="Business name"
                required
                value={form.business_name}
                onChange={(value) => updateField("business_name", value)}
              />

              <TextInput
                label="Contact name"
                required
                value={form.contact_name}
                onChange={(value) => updateField("contact_name", value)}
              />

              <TextInput
                label="Email"
                type="email"
                required
                value={form.email}
                onChange={(value) => updateField("email", value)}
              />

              <TextInput
                label="Phone"
                value={form.phone}
                onChange={(value) => updateField("phone", value)}
              />

              <TextInput
                label="Trade / primary services"
                required
                placeholder="Remodeling, roofing, plumbing, landscaping..."
                value={form.top_services}
                onChange={(value) => updateField("top_services", value)}
              />

              <TextInput
                label="City / service area"
                required
                placeholder="Santa Cruz, Aptos, Monterey, San Jose..."
                value={form.service_area}
                onChange={(value) => updateField("service_area", value)}
              />

              <TextInput
                label="Website URL"
                placeholder="https://..."
                value={form.website_url}
                onChange={(value) => updateField("website_url", value)}
              />

              <TextInput
                label="Google Business Profile link"
                placeholder="Google Maps / Business Profile URL"
                value={form.google_business_profile_url}
                onChange={(value) =>
                  updateField("google_business_profile_url", value)
                }
              />
            </div>
          </FormSection>

          <FormSection
            eyebrow="Step 2"
            title="Current Lead Flow"
            description="Where do new inquiries come from, and how quickly are they handled?"
          >
            <div>
              <p className="mb-3 text-sm font-medium text-white/80">
                How do leads currently come in?
                <span className="text-[#C9A84C]"> *</span>
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {leadSourceOptions.map((source) => (
                  <label
                    key={source}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/75 transition hover:bg-white/[0.06]"
                  >
                    <input
                      type="checkbox"
                      checked={form.lead_sources.includes(source)}
                      onChange={() => toggleLeadSource(source)}
                      className="h-4 w-4 rounded border-white/20 bg-black"
                    />
                    {source}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <SelectInput
                label="How quickly do you typically respond?"
                value={form.response_speed}
                onChange={(value) => updateField("response_speed", value)}
                options={[
                  "Same hour",
                  "Same day",
                  "Next day",
                  "Whenever I get to it",
                  "Not sure",
                ]}
              />

              <SelectInput
                label="Do you currently track leads anywhere?"
                value={form.lead_tracking_method}
                onChange={(value) => updateField("lead_tracking_method", value)}
                options={[
                  "Spreadsheet",
                  "CRM",
                  "Notebook",
                  "Phone only",
                  "Nothing",
                  "Other",
                ]}
              />

              <SelectInput
                label="Do you follow up if they do not reply?"
                value={form.follows_up}
                onChange={(value) => updateField("follows_up", value)}
                options={["Yes", "No", "Sometimes"]}
              />

              <TextInput
                label="Roughly how many inquiries per week?"
                placeholder="Example: 5–10"
                value={form.leads_per_week}
                onChange={(value) => updateField("leads_per_week", value)}
              />
            </div>

            <div className="mt-6">
              <TextArea
                label="When someone calls and you miss it, what happens?"
                required
                placeholder="Voicemail? Call back later? Text back? Nothing consistent?"
                value={form.missed_call_process}
                onChange={(value) => updateField("missed_call_process", value)}
              />
            </div>
          </FormSection>

          <FormSection
            eyebrow="Step 3"
            title="Biggest Lead Problem"
            description="Tell me what feels most broken, frustrating, or inconsistent right now."
          >
            <div className="space-y-5">
              <TextArea
                label="What is your biggest frustration with getting, responding to, or keeping leads?"
                required
                placeholder="Examples: missing calls, slow replies, tire-kickers, leads ghosting, forgetting follow-ups, not knowing who to call back..."
                value={form.biggest_frustration}
                onChange={(value) => updateField("biggest_frustration", value)}
              />

              <TextArea
                label="What usually happens after the first response?"
                placeholder="Do you schedule an estimate, ask questions, send a quote, wait for them to reply, follow up later?"
                value={form.follow_up_method}
                onChange={(value) => updateField("follow_up_method", value)}
              />

              <TextArea
                label="Anything you already know needs to change?"
                placeholder="Optional — share anything you already suspect is costing you jobs."
                value={form.known_process_issues}
                onChange={(value) => updateField("known_process_issues", value)}
              />
            </div>
          </FormSection>

          {errorMessage ? (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {errorMessage}
            </div>
          ) : null}

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <p className="text-sm leading-7 text-white/60">
              By submitting this intake, you are requesting a practical review
              of your current lead response process. This is not a promise of
              new leads or search ranking results. The goal is to identify
              useful fixes for missed calls, slow replies, intake, tracking, and
              follow-up.
            </p>

            <button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="mt-6 w-full rounded-xl bg-[#C9A84C] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#DDBD62] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {isSubmitting ? "Submitting..." : "Request My Audit"}
            </button>
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-[#C9A84C]/25 bg-[#C9A84C]/10 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#E8D48B]">
              What happens next
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <p className="font-semibold">1. I review your lead flow</p>
                <p className="mt-1 text-sm leading-6 text-white/60">
                  I look for missed-call, response-time, intake, follow-up, and
                  conversion gaps.
                </p>
              </div>

              <div>
                <p className="font-semibold">
                  2. You receive a practical report
                </p>
                <p className="mt-1 text-sm leading-6 text-white/60">
                  The report shows the biggest leaks and the first fixes to
                  make.
                </p>
              </div>

              <div>
                <p className="font-semibold">
                  3. You can implement or get help
                </p>
                <p className="mt-1 text-sm leading-6 text-white/60">
                  You can use the recommendations yourself or ask for help
                  setting up scripts, tracking, and follow-up.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <p className="font-semibold">Good to know</p>

            <ul className="mt-4 space-y-3 text-sm leading-6 text-white/60">
              <li>Most audits are reviewed within 1–2 business days.</li>
              <li>No complicated software is required to start.</li>
              <li>The audit focuses on leads you are already getting.</li>
            </ul>
          </div>
        </aside>
      </form>
    </main>
  );
}

function FormSection({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A84C]">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-3 text-sm leading-7 text-white/60">{description}</p>
      </div>
      {children}
    </section>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-white/80">
        {label}
        {required ? <span className="text-[#C9A84C]"> *</span> : null}
      </span>
      <input
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#C9A84C]/70"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-white/80">
        {label}
        {required ? <span className="text-[#C9A84C]"> *</span> : null}
      </span>
      <textarea
        required={required}
        value={value}
        placeholder={placeholder}
        rows={4}
        onChange={(event) => onChange(event.target.value)}
        className="w-full resize-y rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm leading-7 text-white outline-none transition placeholder:text-white/30 focus:border-[#C9A84C]/70"
      />
    </label>
  );
}

function SelectInput({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-white/80">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition focus:border-[#C9A84C]/70"
      >
        <option value="">Select one</option>
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#080A0D]">
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
