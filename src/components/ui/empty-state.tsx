import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
};

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-card border border-line px-6 py-20 text-center">
      <Icon aria-hidden className="size-8 text-muted" strokeWidth={1.25} />
      <h2 className="mt-6 text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-pretty text-muted">{description}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
