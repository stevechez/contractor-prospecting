export type ProspectStatus =
  | "new"
  | "researched"
  | "audited"
  | "contacted"
  | "replied"
  | "call_booked"
  | "won"
  | "lost";

export type ProspectPriority = "low" | "medium" | "high";

export type Prospect = {
  id: string;
  user_id: string;
  company_name: string;
  trade: string | null;
  city: string | null;
  website_url: string | null;
  google_business_url: string | null;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  status: ProspectStatus;
  priority: ProspectPriority;
  notes_summary: string | null;
  created_at: string;
  updated_at: string;
};

export const prospectStatuses: ProspectStatus[] = [
  "new",
  "researched",
  "audited",
  "contacted",
  "replied",
  "call_booked",
  "won",
  "lost",
];

export const prospectPriorities: ProspectPriority[] = ["low", "medium", "high"];

export const prospectStatusLabels: Record<ProspectStatus, string> = {
  new: "New",
  researched: "Researched",
  audited: "Audited",
  contacted: "Contacted",
  replied: "Replied",
  call_booked: "Call Booked",
  won: "Won",
  lost: "Lost",
};

export const prospectPriorityLabels: Record<ProspectPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
