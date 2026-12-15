import { z } from "zod";

// Mirrors the backend's question validation for chapter quizzes.
// There are two kinds of questions: MCQ (pick one option) and
// NUMERICAL (type a number, correct within a tolerance).

// Up to 12 digits before the decimal point and 6 after, optional minus sign
const NUMBER_PATTERN = /^-?\d{1,12}(\.\d{1,6})?$/;

const commonFields = {
  question: z.string().trim().min(1, "Question is required"),
  explanation: z.string().trim().nullable().optional(),
  isActive: z.boolean().optional(),
};

const mcqQuestionSchema = z.object({
  ...commonFields,
  type: z.literal("MCQ"),
  options: z
    .array(
      z
        .object({
          // Existing option id, so the backend can keep its saved image
          id: z.string().optional(),
          text: z.string().trim(),
          isCorrect: z.boolean(),
          removeImage: z.boolean().optional(),
          // Form-only flag: an image can stand in for the text
          hasImage: z.boolean().optional(),
        })
        .refine((option) => option.text || option.hasImage, {
          message: "Add option text or an image",
          path: ["text"],
        }),
    )
    .min(2, "A question must have at least two options")
    .max(6, "A question cannot have more than six options")
    .refine((options) => options.filter((o) => o.isCorrect).length === 1, {
      message: "Mark exactly one option as correct",
    }),
});

const numericalQuestionSchema = z.object({
  ...commonFields,
  type: z.literal("NUMERICAL"),
  numericalAnswer: z
    .string()
    .trim()
    .min(1, "Correct answer is required")
    .regex(
      NUMBER_PATTERN,
      "Enter a valid number (up to 12 digits and 6 decimal places)",
    ),
  numericalTolerance: z
    .string()
    .trim()
    .regex(
      /^\d{1,12}(\.\d{1,6})?$/,
      "Tolerance must be 0 or more (up to 6 decimal places)",
    ),
});

// Picks the right schema based on the question's type
const getQuizQuestionSchema = (type) =>
  type === "NUMERICAL" ? numericalQuestionSchema : mcqQuestionSchema;

export { getQuizQuestionSchema, mcqQuestionSchema, numericalQuestionSchema };
