"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { CommentFields, CommentFormState } from "@/app/posts/[id]/comments/actions";
import { CommentItem } from "./comment-item";

type Action = (state: CommentFormState, formData: FormData) => Promise<CommentFormState>;

interface CommentThreadProps {
  action: Action;
  initialCount: number;
  children: React.ReactNode;
}

const INITIAL_STATE: CommentFormState = { status: "idle", submitted: [] };

export function CommentThread({ action, initialCount, children }: CommentThreadProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);
  const [preview, setPreview] = useState<CommentFields | null>(null);
  const lastSubmittedRef = useRef<HTMLLIElement>(null);
  const submittedCount = state.submitted.length;

  useEffect(() => {
    if (submittedCount > 0) {
      lastSubmittedRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [submittedCount]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    setPreview({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      body: String(data.get("body") ?? ""),
    });
  }

  const total = initialCount + submittedCount;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-labelledby="comments-title">
        <h2 id="comments-title" className="mb-4 text-lg font-semibold">
          {total} {total === 1 ? "comment" : "comments"}
        </h2>

        <ol className="space-y-3">
          {children}

          {state.submitted.map((comment, i) => (
            <CommentItem
              key={comment.clientId}
              {...comment}
              className="animate-in border-accent/60"
              ref={i === submittedCount - 1 ? lastSubmittedRef : undefined}
              badge={<Badge>you · just now</Badge>}
            />
          ))}

          {isPending && preview && (
            <CommentItem {...preview} className="animate-in opacity-60" badge={<Badge pulse>sending…</Badge>} />
          )}
        </ol>
      </section>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <form
          action={formAction}
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-surface p-5"
          aria-describedby="form-status"
        >
          <div>
            <h2 className="font-semibold">Leave a comment</h2>
            <p className="text-sm text-muted">Be kind. Lorem ipsum is welcome.</p>
          </div>

          <Field
            label="Name"
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={80}
            defaultValue={state.values?.name}
            error={state.fieldErrors?.name}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={120}
            defaultValue={state.values?.email}
            error={state.fieldErrors?.email}
          />
          <Field
            label="Comment"
            name="body"
            multiline
            minLength={3}
            maxLength={1000}
            defaultValue={state.values?.body}
            error={state.fieldErrors?.body}
          />

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            {isPending && (
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {isPending ? "Posting…" : "Post comment"}
          </button>

          <p
            id="form-status"
            role="status"
            aria-live="polite"
            className={`min-h-5 text-sm ${state.status === "error" ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}
          >
            {!isPending && state.message}
          </p>
        </form>
      </aside>
    </div>
  );
}

function Badge({ children, pulse }: { children: React.ReactNode; pulse?: boolean }) {
  return (
    <span
      className={`rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent ${pulse ? "animate-pulse" : ""}`}
    >
      {children}
    </span>
  );
}

interface FieldProps {
  label: string;
  name: keyof CommentFields;
  type?: string;
  multiline?: boolean;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  defaultValue?: string;
  error?: string;
}

function Field({ label, name, type = "text", multiline, error, ...props }: FieldProps) {
  const id = `field-${name}`;
  const errorId = `${id}-error`;
  const shared = {
    id,
    name,
    required: true,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className:
      "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/20 aria-invalid:border-red-500",
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} {...props} rows={5} className={`${shared.className} resize-y`} />
      ) : (
        <input {...shared} {...props} type={type} />
      )}
      {error && (
        <p id={errorId} className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
