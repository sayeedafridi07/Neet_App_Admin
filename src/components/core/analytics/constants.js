import { formatExportDate } from "../../../utils/exportCsv";

export const DEFAULT_PERIOD = "30d";

export const periodOptions = [
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "90 Days", value: "90d" },
  { label: "All Time", value: "all" },
];

// The API rejects limits above 100
export const rowsPerPageOptions = [10, 20, 50, 100];

// `key` is the level's name in overview.distribution. The accuracy ranges
// mirror PERFORMANCE_THRESHOLDS in the backend's analytics service.
export const performanceLevels = {
  STRONG: {
    key: "strong",
    label: "Strong",
    hint: "80% accuracy or more",
    bar: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  AVERAGE: {
    key: "average",
    label: "Average",
    hint: "50% to 80% accuracy",
    bar: "bg-amber-400",
    badge: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  WEAK: {
    key: "weak",
    label: "Weak",
    hint: "Below 50% accuracy",
    bar: "bg-red-500",
    badge: "bg-red-50 text-red-700 border border-red-200",
  },
  NOT_ENOUGH_DATA: {
    key: "notEnoughData",
    label: "Not Enough Data",
    hint: "Fewer than 20 answered",
    bar: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 border border-slate-200",
  },
  NOT_ATTEMPTED: {
    key: "notAttempted",
    label: "Not Attempted",
    hint: "No questions answered",
    bar: "bg-slate-200",
    badge: "bg-white text-slate-500 border border-slate-200",
  },
};

// Columns with a `sortBy` can be sorted by the API
export const tableColumns = [
  { label: "SNO" },
  { label: "Student", sortBy: "name" },
  { label: "Level" },
  { label: "Accuracy", sortBy: "accuracy" },
  { label: "Average Score", sortBy: "averageScore" },
  { label: "Total Score", sortBy: "totalScore" },
  { label: "Quizzes", sortBy: "completedAttempts" },
  { label: "Correct" },
  { label: "Wrong" },
  { label: "Skipped" },
  { label: "Last Attempt", sortBy: "lastAttemptAt" },
  { label: "School" },
  { label: "City" },
  { label: "Target Year" },
];

// CSV column title -> how to get its value from a student
export const exportColumns = {
  Student: (s) => s.name || "Unnamed student",
  Phone: (s) => s.phone,
  Status: (s) => (s.isActive ? "Active" : "Inactive"),
  Level: (s) => performanceLevels[s.performanceLevel]?.label,
  "Accuracy (%)": (s) => s.accuracy,
  "Average Score": (s) => s.averageScore,
  "Total Score": (s) => s.totalScore,
  Quizzes: (s) => s.completedAttempts,
  Correct: (s) => s.correctAnswers,
  Wrong: (s) => s.wrongAnswers,
  Skipped: (s) => s.skippedAnswers,
  "Last Attempt": (s) => formatExportDate(s.lastAttemptAt),
  School: (s) => s.schoolName,
  City: (s) => s.city,
  "Target Year": (s) => s.targetYear,
};
