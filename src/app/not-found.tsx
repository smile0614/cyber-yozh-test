import Link from "next/link";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <p className="font-mono text-7xl font-semibold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">This post wandered off</h1>
      <p className="mt-2 text-muted">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
      <Link
        href={routes.home()}
        className="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background hover:opacity-90"
      >
        Back to the feed
      </Link>
    </div>
  );
}
