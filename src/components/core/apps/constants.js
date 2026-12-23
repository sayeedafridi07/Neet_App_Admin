// Values match the backend Exam and Language enums
export const EXAM_OPTIONS = [
  { id: "NEET", value: "NEET", label: "NEET" },
  { id: "JEE", value: "JEE", label: "JEE" },
];

export const LANGUAGE_OPTIONS = [
  { id: "EN", value: "EN", label: "English" },
  { id: "GU", value: "GU", label: "Gujarati" },
  { id: "HI", value: "HI", label: "Hindi" },
];

export const getLanguageLabel = (value) =>
  LANGUAGE_OPTIONS.find((option) => option.value === value)?.label ?? value;
