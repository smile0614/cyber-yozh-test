"use server";

import { z } from "zod";
import { createComment } from "@/lib/api";
import type { SubmittedComment } from "@/lib/types";

const CommentSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80, "Name is too long"),
  email: z.email("Enter a valid email").trim().max(120),
  body: z.string().trim().min(3, "Comment is too short").max(1000, "Keep it under 1000 characters"),
});

export type CommentFields = z.infer<typeof CommentSchema>;

export interface CommentFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof CommentFields, string>>;
  values?: Partial<CommentFields>;
  submitted: SubmittedComment[];
}

export async function addComment(
  postId: number,
  prevState: CommentFormState,
  formData: FormData,
): Promise<CommentFormState> {
  const submitted = Array.isArray(prevState?.submitted) ? prevState.submitted.slice(-50) : [];

  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    body: String(formData.get("body") ?? ""),
  };

  const parsed = CommentSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: CommentFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof CommentFields;
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors, values: raw, submitted };
  }

  try {
    const comment = await createComment(postId, parsed.data);
    return {
      status: "success",
      message: "Comment posted!",
      values: { name: parsed.data.name, email: parsed.data.email },
      submitted: [...submitted, comment],
    };
  } catch (error) {
    console.error("[addComment]", error);
    return {
      status: "error",
      message: "Couldn't post your comment. Please try again.",
      values: raw,
      submitted,
    };
  }
}
