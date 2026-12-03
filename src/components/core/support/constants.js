export const SUPPORT_TICKETS_QUERY_KEY = ["supportTickets"];

export const REPLY_MAX_LENGTH = 2000;

export const categoryLabels = {
  TECHNICAL: "Technical",
  PAYMENT: "Payment",
  CONTENT: "Content",
  ACCOUNT: "Account",
  FEEDBACK: "Feedback",
  OTHER: "Other",
};

export const statusLabels = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
};

export const statusStyles = {
  OPEN: "bg-slate-100 text-slate-600 border border-slate-200",
  IN_PROGRESS: "bg-amber-50 text-amber-700 border border-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

const toOptions = (labels) =>
  Object.entries(labels).map(([value, label]) => ({ label, value }));

export const statusOptions = toOptions(statusLabels);
export const categoryOptions = toOptions(categoryLabels);

// "All" maps to "" and is stripped before the request
export const categoryFilterOptions = [
  { label: "All Categories", value: "" },
  ...categoryOptions,
];
export const statusFilterOptions = [
  { label: "All Statuses", value: "" },
  ...statusOptions,
];
