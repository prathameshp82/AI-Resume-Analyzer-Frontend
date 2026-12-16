"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface ScoreTrendChartProps {
  data: { label: string; score: number }[];
  /** Single series colour (one hue — no legend needed for one series). */
  color?: string;
  seriesName?: string;
  height?: number;
}

/** Single-series 0–100 score trend with crosshair tooltip. */
export default function ScoreTrendChart({ data, color = "#4f46e5", seriesName = "Score", height = 240 }: ScoreTrendChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  // Charts live inside tabs that may be display:none; only render once the container has a real size.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} style={{ height }} className="w-full" role="img" aria-label={`${seriesName} trend chart with ${data.length} data points`}>
      {width > 0 && (
      <ResponsiveContainer width={width} height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} minTickGap={16} />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <ReferenceLine y={80} stroke="#10b981" strokeDasharray="4 4" strokeOpacity={0.6} label={{ value: "Excellent (80+)", position: "insideBottomLeft", fontSize: 10, fill: "#64748b" }} />
          <Tooltip
            cursor={{ stroke: "#94a3b8", strokeDasharray: "3 3" }}
            contentStyle={{
              backgroundColor: "#fff",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              boxShadow: "0 10px 25px -5px rgba(15,23,42,0.12)",
              padding: "8px 12px",
              fontSize: 12,
            }}
            labelStyle={{ color: "#0f172a", fontWeight: 600, marginBottom: 2 }}
            itemStyle={{ color: "#334155" }}
            formatter={(value) => [`${value} / 100`, seriesName]}
          />
          <Area
            type="monotone"
            dataKey="score"
            name={seriesName}
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={{ r: 4, fill: color, stroke: "#fff", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: color, stroke: "#fff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      )}
    </div>
  );
}
