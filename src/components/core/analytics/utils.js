export const formatNumber = (value) =>
  typeof value === "number" ? value.toLocaleString("en-IN") : "-";

export const formatPercent = (value) =>
  typeof value === "number" ? `${value}%` : "-";
