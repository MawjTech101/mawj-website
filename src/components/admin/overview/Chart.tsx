"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { dayBefore, labelledDays, longDay, shortDay, ticksFor, type Length, type Period } from "@/lib/dashboard/overview/days";
import { numberText } from "@/lib/dashboard/overview/texts";

const HEIGHT = 300;
const LOW_HEIGHT = 220;
/** Below this width the chart is lower, so that the cards after it can be seen on a phone. */
const NARROW = 560;
const SPACE = { top: 12, right: 14, bottom: 30, left: 44 };
/** From here on the box with the numbers stands on the other side of the line. */
const TURN = 0.6;

interface ChartProps {
  label: string;
  period: Period;
  length: Length;
  /** Today. */
  last: Date;
}

const pathOf = (points: [number, number][]): string => points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** One number, day by day, and behind it the days before. The mouse, a finger or the arrow keys read a single day. */
export function Chart({ label, period, length, last }: ChartProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [chosen, setChosen] = useState<number>();

  useEffect(() => {
    if (!frame.current) return;
    const watcher = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    watcher.observe(frame.current);
    return () => watcher.disconnect();
  }, []);

  const { days, before } = period;
  const end = days.length - 1;
  const at = chosen === undefined ? undefined : Math.min(chosen, end);
  const height = width < NARROW ? LOW_HEIGHT : HEIGHT;
  const ticks = ticksFor(Math.max(...days, ...(before?.days ?? [])));
  const top = ticks[ticks.length - 1];
  const x = (i: number) => SPACE.left + (i / Math.max(1, end)) * (width - SPACE.left - SPACE.right);
  const y = (value: number) => height - SPACE.bottom - (value / top) * (height - SPACE.top - SPACE.bottom);
  const points = (values: readonly number[]) => values.map((value, i): [number, number] => [x(i), y(value)]);
  const line = points(days);
  const dayAt = (i: number) => dayBefore(last, end - i);

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const along = (event.clientX - event.currentTarget.getBoundingClientRect().left - SPACE.left) / (width - SPACE.left - SPACE.right);
    setChosen(Math.round(Math.min(1, Math.max(0, along)) * end));
  };
  const step = (event: KeyboardEvent) => {
    const next = { ArrowLeft: (at ?? end + 1) - 1, ArrowRight: (at ?? end) + 1, Home: 0, End: end }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setChosen(Math.min(end, Math.max(0, next)));
  };

  return (
    <>
      <div
        ref={frame}
        className="ad-chart"
        role="group"
        aria-label={`${label}, day by day. The arrow keys go through the days.`}
        tabIndex={0}
        style={{ blockSize: height }}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setChosen(undefined)}
        onKeyDown={step}
        onBlur={() => setChosen(undefined)}
      >
        {width > 0 && (
          <svg width={width} height={height} aria-hidden="true">
            {ticks.map((tick) => (
              <g key={tick}>
                <line className="ad-grid" x1={SPACE.left} x2={width - SPACE.right} y1={y(tick)} y2={y(tick)} />
                <text className="ad-axis" x={SPACE.left - 12} y={y(tick)} dy="0.35em" textAnchor="end">
                  {numberText(tick)}
                </text>
              </g>
            ))}
            {labelledDays(length).map((i) => (
              <text key={i} className="ad-axis" x={x(i)} y={height - 6} textAnchor={i === end ? "end" : i === 0 ? "start" : "middle"}>
                {i === end ? "Today" : shortDay(dayAt(i))}
              </text>
            ))}
            {before && <path className="ad-chart-before" d={pathOf(points(before.days))} />}
            <path className="ad-chart-area" d={`${pathOf(line)}L${x(end)} ${y(0)}L${x(0)} ${y(0)}Z`} />
            <path className="ad-chart-line" d={pathOf(line.slice(0, -1))} />
            {/* Today is not over, so the way to it is only a beginning. */}
            <path className="ad-chart-line" data-today="" d={pathOf(line.slice(-2))} />
            {at !== undefined && (
              <>
                <line className="ad-chart-cross" x1={x(at)} x2={x(at)} y1={SPACE.top} y2={y(0)} />
                <circle className="ad-chart-dot" cx={x(at)} cy={y(days[at])} r="5" />
              </>
            )}
          </svg>
        )}
        {at !== undefined && (
          <div className="ad-tip" data-turned={at / Math.max(1, end) > TURN || undefined} style={{ insetInlineStart: x(at) }} role="status">
            <p>{at === end ? "Today, so far" : longDay(dayAt(at))}</p>
            <p>
              <strong>{numberText(days[at])}</strong> {label.toLowerCase()}
            </p>
            {before && (
              <p>
                {numberText(before.days[at])} on {shortDay(dayBefore(dayAt(at), length))}
              </p>
            )}
          </div>
        )}
      </div>
      <table className="only-read">
        <caption>{label}</caption>
        <tbody>
          {days.map((value, i) => (
            <tr key={i}>
              <th scope="row">{longDay(dayAt(i))}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
