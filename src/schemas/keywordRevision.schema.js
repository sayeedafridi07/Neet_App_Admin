import { z } from "zod";

// Title is optional on its own: the modal requires either a title or an image
const createKeywordRevisionSchema = z.object({
  title: z.string().trim(),

  description: z.string().trim().min(1, "Description is required"),

  pageReference: z.string().trim().min(1, "Reference page number is required"),

  order: z.coerce
    .number()
    .int()
    .min(1, "Sort order must be a positive integer"),

  isActive: z.boolean().optional(),

  chapterId: z.uuid("Invalid chapter ID"),
});

const updateKeywordRevisionSchema = createKeywordRevisionSchema.omit({
  chapterId: true,
});

export { createKeywordRevisionSchema, updateKeywordRevisionSchema };
