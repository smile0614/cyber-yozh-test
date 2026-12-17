import { capitalize, hue, initials } from "@/lib/format";

interface CommentItemProps {
  name: string;
  email: string;
  body: string;
  badge?: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLLIElement>;
}

export function CommentItem({ name, email, body, badge, className = "", ref }: CommentItemProps) {
  return (
    <li ref={ref} className={`flex gap-4 rounded-xl border border-border bg-surface p-5 ${className}`}>
      <div
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold text-white"
        style={{ backgroundColor: `hsl(${hue(email)} 55% 50%)` }}
      >
        {initials(name)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <p className="font-medium">{capitalize(name)}</p>
          <p className="truncate font-mono text-xs text-muted">{email.toLowerCase()}</p>
          {badge}
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/85">{body}</p>
      </div>
    </li>
  );
}
