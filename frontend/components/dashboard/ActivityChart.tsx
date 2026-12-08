"use client";

import { useState } from "react";
import type { ActivityPoint, ChartRange } from "@/lib/types/dashboard";
import { formatCompactK, formatCount } from "@/lib/services/dashboard";
import { AdminIcon } from "@/components/admin/Icons";

interface ActivityChartProps {
  data: ActivityPoint[];
  chartRange: ChartRange;
  onChartRangeChange: (range: ChartRange) => void;
}

interface Coord {
  x: number;
  y: number;
  point: ActivityPoint;
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 250;
const PAD_LEFT = 50;
const PAD_RIGHT = 24;
const PAD_TOP = 20;
const PAD_BOTTOM = 36;

interface YAxisScale {
  maxValue: number;
  ticks: number[];
}

function buildYAxisScale(data: ActivityPoint[]): YAxisScale {
  const peak = data.reduce((max, point) => Math.max(max, point.value), 0);
  if (peak <= 3) {
    return { maxValue: 3, ticks: [0, 1, 2, 3] };
  }

  const rawStep = Math.ceil(peak / 3);
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let niceNormalized = 10;
  if (normalized <= 1) niceNormalized = 1;
  else if (normalized <= 2) niceNormalized = 2;
  else if (normalized <= 5) niceNormalized = 5;

  const step = Math.max(1, niceNormalized * magnitude);
  return {
    maxValue: step * 3,
    ticks: [0, step, step * 2, step * 3],
  };
}

function buildSmoothPath(coords: Coord[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let path = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

export function ActivityChart({
  data,
  chartRange,
  onChartRangeChange,
}: ActivityChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const plotWidth = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const baselineY = PAD_TOP + plotHeight;

  const { maxValue, ticks: yTicks } = buildYAxisScale(data);

  const coords: Coord[] = data.map((point, index) => {
    const x =
      data.length > 1
        ? PAD_LEFT + (index / (data.length - 1)) * plotWidth
        : PAD_LEFT + plotWidth / 2;
    const clamped = Math.max(0, Math.min(maxValue, point.value));
    const y = baselineY - (clamped / maxValue) * plotHeight;
    return { x, y, point };
  });

  const linePath = buildSmoothPath(coords);
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${coords[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`
      : "";

  const peakVal = data.reduce((max, point) => Math.max(max, point.value), 0);
  const summaryAria =
    data.length > 0
      ? `Grafik aktivitas platform untuk ${data.length} periode, nilai tertinggi ${formatCount(peakVal)}`
      : "Grafik aktivitas platform kosong";

  const activeCoord = activeIndex !== null ? coords[activeIndex] : null;

  return (
    <section className="admin-card relative flex flex-col p-4 pt-6 sm:p-5 sm:pt-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="admin-pill-title -mt-9 -rotate-3 bg-gradient-to-r from-[var(--color-magenta)] to-[var(--color-purple)] px-4 py-1 text-sm sm:-mt-10 sm:text-base">
          Platform Activity
        </h2>

        <div className="relative inline-flex items-center">
          <select
            aria-label="Rentang grafik"
            value={chartRange}
            onChange={(e) => onChartRangeChange(e.target.value as ChartRange)}
            className="min-h-[40px] appearance-none rounded-full border-2 border-[var(--color-border-subtle)] bg-[var(--color-white)] py-1.5 pl-3.5 pr-8 font-mono text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-purple)]"
          >
            <option value="this_month">This Month</option>
            <option value="this_year">This Year</option>
          </select>
          <AdminIcon
            name="chevronDown"
            size={14}
            className="pointer-events-none absolute right-3 text-[var(--color-muted)]"
          />
        </div>
      </div>

      <div className="admin-card-dashed relative flex-1 p-3 sm:p-4">
        {data.length === 0 ? (
          <div className="flex min-h-[210px] items-center justify-center text-center font-mono text-sm text-[var(--color-muted)]">
            Belum ada data aktivitas.
          </div>
        ) : (
          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              role="img"
              aria-label={summaryAria}
              className="block h-auto w-full overflow-visible"
            >
              <defs>
                <linearGradient id="activityAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-purple)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--color-magenta)" stopOpacity="0.03" />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines & Y-axis labels */}
              {yTicks.map((tick) => {
                const y = baselineY - (tick / maxValue) * plotHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={PAD_LEFT}
                      x2={CHART_WIDTH - PAD_RIGHT}
                      y1={y}
                      y2={y}
                      stroke="rgba(168, 85, 247, 0.14)"
                      strokeWidth="1"
                    />
                    <text
                      x={PAD_LEFT - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[var(--color-muted)] font-mono text-[12px]"
                    >
                      {formatCompactK(tick)}
                    </text>
                  </g>
                );
              })}

              {/* Vertical subtle grid lines */}
              {coords.map((coord, i) => (
                <line
                  key={`v-${i}`}
                  x1={coord.x}
                  x2={coord.x}
                  y1={PAD_TOP}
                  y2={baselineY}
                  stroke="rgba(168, 85, 247, 0.1)"
                  strokeWidth="1"
                />
              ))}

              {/* Area & smooth line */}
              <path d={areaPath} fill="url(#activityAreaFill)" />
              <path
                d={linePath}
                fill="none"
                stroke="var(--color-purple)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* X-axis period labels */}
              {coords.map((coord, i) => (
                <text
                  key={`x-${coord.point.label}-${i}`}
                  x={coord.x}
                  y={CHART_HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-[var(--color-muted)] font-mono text-[11px]"
                >
                  {coord.point.label}
                </text>
              ))}

              {/* Interactive data points */}
              {coords.map((coord, index) => {
                const isActive = activeIndex === index;
                return (
                  <g key={`${coord.point.label}-${index}`}>
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={isActive ? 5.5 : 3.5}
                      fill="var(--color-white)"
                      stroke="var(--color-purple)"
                      strokeWidth="2"
                      className="transition-all"
                    />
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={14}
                      fill="transparent"
                      tabIndex={0}
                      role="button"
                      aria-label={`${coord.point.label}: ${formatCount(coord.point.value)}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseLeave={() => setActiveIndex(null)}
                      onFocus={() => setActiveIndex(index)}
                      onBlur={() => setActiveIndex(null)}
                      className="cursor-pointer outline-none"
                    />
                  </g>
                );
              })}

              {/* Tooltip */}
              {activeCoord && (
                <g
                  transform={`translate(${Math.min(
                    Math.max(activeCoord.x, PAD_LEFT + 48),
                    CHART_WIDTH - PAD_RIGHT - 48,
                  )}, ${Math.max(activeCoord.y - 16, PAD_TOP + 22)})`}
                  className="pointer-events-none"
                >
                  <rect
                    x="-54"
                    y="-32"
                    width="108"
                    height="26"
                    rx="8"
                    fill="var(--color-ink)"
                  />
                  <text
                    x="0"
                    y="-15"
                    textAnchor="middle"
                    fill="var(--color-white)"
                    className="font-mono text-[11px] font-bold"
                  >
                    {`${activeCoord.point.label}: ${formatCompactK(activeCoord.point.value)}`}
                  </text>
                </g>
              )}
            </svg>
          </div>
        )}
      </div>
    </section>
  );
}
