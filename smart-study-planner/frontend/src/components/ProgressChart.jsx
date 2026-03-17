import React, { useMemo } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function ProgressChart({ data }) {
  const avgHours = useMemo(() => {
    if (!data?.length) return 0;
    const total = data.reduce((acc, d) => acc + Number(d.hours || 0), 0);
    return total / data.length;
  }, [data]);

  const isEmpty = !data?.length || data.every((d) => Number(d.hours || 0) === 0 && Number(d.sessionsDone || 0) === 0);

  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-slate-200">Progression (14 jours)</div>
          <div className="text-xs text-slate-400">Heures terminees et sessions terminees</div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="px-2 py-1 rounded-lg border border-slate-800 bg-slate-950/40 text-slate-300">
            <span className="inline-block align-middle h-2 w-2 rounded-full bg-cyan-300 mr-2" />
            Heures
          </div>
          <div className="px-2 py-1 rounded-lg border border-slate-800 bg-slate-950/40 text-slate-300">
            <span className="inline-block align-middle h-2 w-2 rounded-full bg-emerald-300 mr-2" />
            Sessions
          </div>
        </div>
      </div>

      <div className="h-72 mt-4">
        {isEmpty ? (
          <div className="h-full grid place-items-center text-sm text-slate-400">
            Pas encore de donnees. Termine des sessions pour voir la progression.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="hoursFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="4 8" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={{ stroke: "rgba(148,163,184,0.18)" }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                yAxisId="hours"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={36}
              />
              <YAxis
                yAxisId="sessions"
                orientation="right"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={28}
                allowDecimals={false}
              />

              <Tooltip
                cursor={{ stroke: "rgba(148,163,184,0.18)" }}
                contentStyle={{
                  background: "#0b1220",
                  border: "1px solid rgba(148,163,184,0.2)",
                  borderRadius: 12,
                }}
                labelStyle={{ color: "#e2e8f0" }}
                formatter={(value, name, props) => {
                  if (name === "hours") return [`${Number(value).toFixed(1)} h`, "Heures"];
                  if (name === "sessionsDone") return [Number(value), "Sessions"];
                  return [value, name];
                }}
                labelFormatter={(_label, payload) => {
                  const d = payload?.[0]?.payload?.date;
                  return d || "";
                }}
              />

              {avgHours > 0 ? (
                <ReferenceLine
                  yAxisId="hours"
                  y={avgHours}
                  stroke="rgba(148,163,184,0.35)"
                  strokeDasharray="6 6"
                />
              ) : null}

              <Area
                yAxisId="hours"
                type="monotone"
                dataKey="hours"
                stroke="#22d3ee"
                fill="url(#hoursFill)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                yAxisId="sessions"
                type="monotone"
                dataKey="sessionsDone"
                stroke="#34d399"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
