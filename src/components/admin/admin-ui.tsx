import Form from "next/form";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function AdminTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="min-w-0 text-title font-semibold break-words">{title}</h1>
      {children}
    </div>
  );
}

type PanelProps = { title?: string; className?: string; children: ReactNode };

export function Panel({ title, className, children }: PanelProps) {
  return (
    <section className={cn("min-w-0 rounded-card border border-line bg-paper p-6", className)}>
      {title && <h2 className="mb-5 font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

const controlStyle =
  "h-11 rounded-control border border-line bg-paper px-4 text-base focus:border-ink focus:outline-none sm:text-sm";

type Choice = {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
};

type AdminSearchProps = {
  action: string;
  placeholder: string;
  search: string;
  choices?: Choice[];
};

/** Search and filters. They live in the address, so a view can be reloaded and shared. */
export function AdminSearch({ action, placeholder, search, choices = [] }: AdminSearchProps) {
  return (
    <Form
      // New keys show the current values after navigation.
      key={[search, ...choices.map(({ value }) => value)].join("|")}
      action={action}
      role="search"
      className="mb-6 flex flex-wrap gap-3"
    >
      <input
        type="search"
        name="kerko"
        defaultValue={search}
        maxLength={80}
        aria-label={placeholder}
        placeholder={placeholder}
        className={cn(controlStyle, "w-full sm:w-80")}
      />
      {choices.map(({ name, label, value, options }) => (
        <select
          key={name}
          name={name}
          defaultValue={value}
          aria-label={label}
          className={cn(controlStyle, "min-w-0 flex-1 sm:flex-none")}
        >
          <option value="">{label}: të gjitha</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ))}
      <Button type="submit" variant="secondary">
        Kërko
      </Button>
    </Form>
  );
}

/** A table that scrolls sideways on small screens instead of widening the page. */
export function AdminTable({ headings, children }: { headings: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-paper">
      <table className="w-full min-w-2xl text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="px-5 py-3 font-normal whitespace-nowrap">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line [&_td]:px-5 [&_td]:py-3">{children}</tbody>
      </table>
    </div>
  );
}

export function NoResults({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-card border border-line bg-paper px-6 py-16 text-center text-muted">
      {children}
    </p>
  );
}

export const rowLink = "font-medium underline-offset-4 hover:underline";
