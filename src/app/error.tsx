"use client";

import Link from "next/link";
import { useEffect } from "react";
import { routes } from "@/lib/routes";

export default function ErrorBoundary({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <div aria-hidden className="grid size-16 place-items-center rounded-full bg-accent-soft text-accent">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-8"
        >
          <path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4.5" />
          <circle cx="12" cy="17" r="0.6" fill="currentColor" />
        </svg>
      </div>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-muted">We couldn&apos;t reach the data source. It&apos;s probably temporary.</p>
      <div className="mt-8 flex gap-3">
        <button
          onClick={() => retry()}
          className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background hover:opacity-90"
        >
          Try again
        </button>
        <Link href={routes.home()} className="inline-flex h-11 items-center rounded-full border border-border px-6 text-sm font-medium hover:bg-surface">
          Home
        </Link>
      </div>
    </div>
  );
}
