import { z } from "zod";

// Empty input must fail, not coerce to 0
const requiredInt = (label, max) =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.coerce
      .number({ error: `${label} is required` })
      .int(`${label} must be a whole number`)
      .min(1, `${label} must be at least 1`)
      .max(max, `${label} must be at most ${max}`),
  );

const createSubjectSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  order: z.coerce.number().int().min(1, "Order must be a positive integer"),
  questionsPerSet: requiredInt("Questions per set", 500),
  // Two duration choices (minutes) offered to students for chapter practice
  durationOptions: z
    .array(requiredInt("Duration", 600))
    .length(2, "Two duration options are required")
    .refine(([a, b]) => a !== b, "Duration options must be different"),
});

const updateSubjectSchema = createSubjectSchema.partial();

export { createSubjectSchema, updateSubjectSchema };
