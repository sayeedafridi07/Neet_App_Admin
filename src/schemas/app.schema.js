import { z } from "zod";

const createAppSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  exam: z.enum(["NEET", "JEE"], "Exam is required"),
  language: z.enum(["EN", "GU", "HI"], "Language is required"),
});

// Exam and language identify the app (and its slug), so they cannot be changed
const updateAppSchema = createAppSchema.pick({ name: true });

export { createAppSchema, updateAppSchema };
