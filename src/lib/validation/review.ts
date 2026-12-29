import { z } from "zod";
import { textBlock } from "./text";

export const MAX_COMMENT = 1000;

export const reviewSchema = z.object({
  rating: z.int("Zgjidh një vlerësim.").min(1, "Zgjidh një vlerësim.").max(5),
  comment: textBlock(MAX_COMMENT),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
