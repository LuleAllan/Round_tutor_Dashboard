'use client';

import { useEffect, useRef, useState } from 'react';

export type RTLinePoint = {
  /** Axis label. Kept short — the tooltip carries the long form. */
  label: string;
  value: number;
  /** Long form for the tooltip and the table, e.g. "Week of 18 Aug". */
  caption?: string;
  /** A period that has not finished yet, so a low value reads as partial. */
  inProgress?: boolean;
};

const HEIGHT = 220;
const PAD = { top: 18, right: 58, bottom: 30, left: 46 };
/** Below this per-point width the axis labels collide, so every other one goes. */
const LABEL_ROOM = 58;

/**
 * A y-axis that tops out on a round number close above the data, with at most
 * four intervals under it — enough to read a value off, short of a ladder.
 *
 * Steps stay on 1/2/5/10 so a whole-number series never draws a `2.5` tick.
 */
function niceScale(max: number): { top: number; ticks: number[] } {
  if (max <= 0) return { top: 1, ticks: [0, 1] };

  const magnitude = 10 ** Math.floor(Math.log10(Math.max(max / 4, 1)));
  const step =
    [1, 2, 5, 10]
      .map((m) => m * magnitude)
      .find((s) => Math.ceil(max / s) <= 4) ?? 10 * magnitude;
  const top = Math.ceil(max / step) * step;

  const ticks: number[] = [];
  for (let tick = 0; tick <= top + 1e-9; tick += step) ticks.push(tick);
  return { top, ticks };
}

/**
 * A single-series line chart drawn as inline SVG — no chart library, and the
 * marks read from the same CSS custom properties as the rest of the console, so
 * it follows the theme toggle without a second palette.
 *
 * One series means no legend: `label` names what is plotted. Values stay
 * reachable without a pointer — the end of the line is labelled, every point
 * takes keyboard focus, and the table underneath lists all of them.
 */
export function RTLineChart({
  points,
  label,
  formatValue = (value: number) => value.toLocaleString('en-US'),
}: {
  points: RTLinePoint[];
  label: string;
  formatValue?: (value: number) => string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  // The crosshair has to hit-test against real pixels, so the SVG is drawn at
  // the measured width rather than scaled from a fixed viewBox.
  useEffect(() => {
    const node = frame.current;
    if (!node) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { top, ticks } = niceScale(Math.max(...points.map((p) => p.value), 0));
  const plotWidth = Math.max(width - PAD.left - PAD.right, 0);
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;

  const x = (index: number) =>
    PAD.left +
    (points.length === 1
      ? plotWidth / 2
      : (plotWidth * index) / (points.length - 1));
  const y = (value: number) => PAD.top + plotHeight * (1 - value / top);

  const line = points
    .map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.value)}`)
    .join(' ');
  const area = `${line} L${x(points.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;

  const last = points[points.length - 1];
  const step = points.length > 1 ? plotWidth / (points.length - 1) : plotWidth;
  const everyOtherLabel = step < LABEL_ROOM;
  const shown = active === null ? null : points[active];

  const summary = `${label}. ${points
    .map((p) => `${p.caption ?? p.label}: ${formatValue(p.value)}`)
    .join(', ')}.`;

  return (
    <div className="flex flex-col gap-3">
      <div ref={frame} className="relative" style={{ height: HEIGHT }}>
        {width > 0 ? (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={summary}
            onPointerLeave={() => setActive(null)}
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="var(--rt-border)"
                  strokeWidth={1}
                />
                <text
                  x={PAD.left - 10}
                  y={y(tick) + 4}
                  textAnchor="end"
                  className="rt-numeric fill-[var(--rt-muted)] text-[11px]"
                >
                  {formatValue(tick)}
                </text>
              </g>
            ))}

            {points.map((point, index) =>
              everyOtherLabel &&
              index % 2 !== 0 &&
              index !== points.length - 1 ? null : (
                <text
                  key={point.label}
                  x={x(index)}
                  y={HEIGHT - 10}
                  textAnchor={
                    index === 0
                      ? 'start'
                      : index === points.length - 1
                        ? 'end'
                        : 'middle'
                  }
                  className="fill-[var(--rt-muted)] text-[11px]"
                >
                  {point.label}
                </text>
              ),
            )}

            <path d={area} fill="var(--rt-accent-active)" fillOpacity={0.1} />
            <path
              d={line}
              fill="none"
              stroke="var(--rt-accent-active)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* The end of the line is the one point worth labelling outright. */}
            <circle
              cx={x(points.length - 1)}
              cy={y(last.value)}
              r={4.5}
              fill="var(--rt-accent-active)"
              stroke="var(--rt-surface)"
              strokeWidth={2}
            />
            <text
              x={x(points.length - 1) + 12}
              y={y(last.value) + 4}
              className="rt-numeric fill-[var(--rt-text)] text-[12px] font-bold"
            >
              {formatValue(last.value)}
            </text>

            {active !== null ? (
              <g>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={PAD.top}
                  y2={PAD.top + plotHeight}
                  stroke="var(--rt-muted)"
                  strokeWidth={1}
                />
                <circle
                  cx={x(active)}
                  cy={y(points[active].value)}
                  r={4.5}
                  fill="var(--rt-accent-active)"
                  stroke="var(--rt-surface)"
                  strokeWidth={2}
                />
              </g>
            ) : null}

            {/* Hit targets are the whole column, so the pointer only has to be
                nearest — never on the 2px line itself. */}
            {points.map((point, index) => (
              <rect
                key={point.label}
                x={x(index) - step / 2}
                y={PAD.top}
                width={step}
                height={plotHeight}
                fill="transparent"
                tabIndex={0}
                aria-label={`${point.caption ?? point.label}: ${formatValue(point.value)}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
              />
            ))}
          </svg>
        ) : null}

        {shown && active !== null ? (
          <div
            role="status"
            className="rt-card pointer-events-none absolute top-0 flex flex-col gap-0.5 px-3 py-2"
            style={{
              left: Math.min(Math.max(x(active), 70), Math.max(width - 70, 70)),
              transform: 'translateX(-50%)',
            }}
          >
            <span className="rt-numeric text-sm font-extrabold text-[var(--rt-text)]">
              {formatValue(shown.value)}
            </span>
            <span className="flex items-center gap-1.5 text-[12px] whitespace-nowrap text-[var(--rt-muted)]">
              <span
                aria-hidden
                className="h-0.5 w-3 rounded-full bg-[var(--rt-accent-active)]"
              />
              {shown.caption ?? shown.label}
              {shown.inProgress ? ' · in progress' : ''}
            </span>
          </div>
        ) : null}
      </div>

      {/* Nothing the chart shows is gated behind a pointer. */}
      <details className="text-[13px] text-[var(--rt-muted)]">
        <summary className="font-semibold">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="text-[12px] tracking-wide uppercase">
              <th scope="col" className="py-1 font-semibold">
                Period
              </th>
              <th scope="col" className="py-1 text-right font-semibold">
                {label}
              </th>
            </tr>
          </thead>
          <tbody className="text-[var(--rt-text)]">
            {points.map((point) => (
              <tr
                key={point.label}
                className="border-t border-[var(--rt-border)]"
              >
                <td className="py-1">
                  {point.caption ?? point.label}
                  {point.inProgress ? ' (in progress)' : ''}
                </td>
                <td className="rt-numeric py-1 text-right">
                  {formatValue(point.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
