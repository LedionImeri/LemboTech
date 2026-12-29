"use client";

import { useState, type KeyboardEvent } from "react";
import { niceMax } from "@/lib/chart";
import { cn } from "@/lib/cn";
import { formatDate, formatPrice } from "@/lib/format";

type Day = { day: string; total: number; orders: number };

const dayLabel = (day: string) => formatDate(new Date(`${day}T12:00:00Z`));

/** Sales per day as columns. Hover, or focus and use the arrow keys, for the details. */
export function SalesChart({ days }: { days: Day[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const top = niceMax(Math.max(...days.map(({ total }) => total)));
  const current = selected === null ? null : days[selected];

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setSelected((index) => Math.min(Math.max((index ?? days.length) + step, 0), days.length - 1));
  }

  return (
    <div>
      <p aria-live="polite" className="mb-4 min-h-6 text-sm">
        {current ? (
          <>
            <strong className="font-semibold tabular-nums">{formatPrice(current.total)}</strong>{" "}
            <span className="text-muted">
              {dayLabel(current.day)}, {current.orders} porosi
            </span>
          </>
        ) : (
          <span className="text-muted">Zgjidh një ditë për detaje.</span>
        )}
      </p>
      <div className="grid grid-cols-[auto_1fr] gap-x-3 text-xs text-muted tabular-nums">
        <div aria-hidden className="flex h-52 flex-col justify-between text-right">
          {[top, top / 2, 0].map((value) => (
            <span key={value} className="-my-2">
              {formatPrice(value)}
            </span>
          ))}
        </div>
        <div
          role="group"
          tabIndex={0}
          aria-label="Shitjet demo për çdo ditë. Përdor shigjetat majtas dhe djathtas."
          onKeyDown={onKeyDown}
          onFocus={() => setSelected((index) => index ?? days.length - 1)}
          onBlur={() => setSelected(null)}
          onPointerLeave={() => setSelected(null)}
          className="relative flex h-52 border-b border-muted"
        >
          <span className="pointer-events-none absolute inset-x-0 top-0 border-t border-line" />
          <span className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-line" />
          {days.map(({ day, total }, index) => (
            <div
              key={day}
              onPointerEnter={() => setSelected(index)}
              onPointerDown={() => setSelected(index)}
              className="relative flex flex-1 items-end justify-center px-px"
            >
              <div
                style={{ height: `${(total / top) * 100}%` }}
                className={cn(
                  "w-full max-w-5 rounded-t-sm transition-colors",
                  selected === null || selected === index ? "bg-ink" : "bg-muted/50",
                  total > 0 && "min-h-0.5",
                )}
              />
            </div>
          ))}
        </div>
        <div aria-hidden className="col-start-2 mt-2 flex justify-between">
          <span>{dayLabel(days[0].day)}</span>
          <span>{dayLabel(days[days.length - 1].day)}</span>
        </div>
      </div>
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer text-muted hover:text-ink">Shfaq si tabelë</summary>
        <table className="mt-3 w-full text-left tabular-nums">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 font-normal">Dita</th>
              <th scope="col" className="py-1 text-right font-normal">Porosi</th>
              <th scope="col" className="py-1 text-right font-normal">Shitje demo</th>
            </tr>
          </thead>
          <tbody>
            {days.filter(({ orders }) => orders > 0).map(({ day, total, orders }) => (
              <tr key={day}>
                <td className="py-1">{dayLabel(day)}</td>
                <td className="py-1 text-right">{orders}</td>
                <td className="py-1 text-right">{formatPrice(total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-muted">Ditët pa porosi nuk shfaqen në tabelë.</p>
      </details>
    </div>
  );
}
