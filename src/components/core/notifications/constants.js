export const NOTIFICATIONS_QUERY_KEY = ["notifications"];

export const TITLE_MAX_LENGTH = 100;
export const BODY_MAX_LENGTH = 500;
export const BROADCAST_TOPIC = "GEMINEET";
export const DATE_FORMAT = "DD MMM YYYY, hh:mm A";

export const statusLabels = {
  PENDING: "Pending",
  SCHEDULED: "Scheduled",
  PROCESSING: "Processing",
  SENT: "Sent",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

export const statusStyles = {
  PENDING: "bg-slate-100 text-slate-600 border border-slate-200",
  SCHEDULED: "bg-sky-50 text-sky-700 border border-sky-200",
  PROCESSING: "bg-amber-50 text-amber-700 border border-amber-200",
  SENT: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  FAILED: "bg-red-50 text-red-700 border border-red-200",
  CANCELLED: "bg-gray-100 text-gray-500 border border-gray-200",
};

// "" = all; stripped before the request
export const statusTabs = [
  { label: "All", value: "" },
  { label: "Upcoming", value: "SCHEDULED" },
  { label: "Sent", value: "SENT" },
  { label: "Failed", value: "FAILED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export const targetFilterOptions = [
  { label: "All Audiences", value: "" },
  { label: "All Students", value: "TOPIC" },
  { label: "Specific Student", value: "USER" },
];
