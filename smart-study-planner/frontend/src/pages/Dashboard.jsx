import React, { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import api from "../lib/api";
import ProgressChart from "../components/ProgressChart";

function buildProgressSeries(sessions, days = 14) {
  const end = dayjs().startOf("day");
  const start = end.subtract(days - 1, "day");

  const map = new Map();
  for (const s of sessions) {
    if (s.status !== "done") continue;
    const d = dayjs(s.date);
    if (!d.isValid()) continue;
    if (d.isBefore(start) || d.isAfter(end)) continue;

    const key = d.format("YYYY-MM-DD");
    const prev = map.get(key) || { hours: 0, sessionsDone: 0 };
    prev.hours += Number(s.duration);
    prev.sessionsDone += 1;
    map.set(key, prev);
  }

  const series = [];
  for (let i = 0; i < days; i++) {
    const d = start.add(i, "day");
    const key = d.format("YYYY-MM-DD");
    const v = map.get(key) || { hours: 0, sessionsDone: 0 };
    series.push({
      date: key,
      label: d.format("DD/MM"),
      hours: Number(v.hours.toFixed(1)),
      sessionsDone: v.sessionsDone,
    });
  }
  return series;
}

export default function Dashboard() {
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/planner");
      setPlans(data.plans || []);
      setSessions(data.sessions || []);
    })();
  }, []);

  const totalHours = useMemo(
    () => sessions.reduce((acc, s) => acc + (s.status === "done" ? Number(s.duration) : 0), 0),
    [sessions]
  );
  const doneCount = useMemo(() => sessions.filter((s) => s.status === "done").length, [sessions]);
  const inProgressCount = useMemo(() => sessions.filter((s) => s.status === "in_progress").length, [sessions]);
  const chartData = useMemo(() => buildProgressSeries(sessions, 14), [sessions]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-4">
          <div className="text-sm text-slate-400">Heures etudiees</div>
          <div className="text-3xl font-semibold mt-2">{totalHours.toFixed(1)}h</div>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="text-sm text-slate-400">Sessions terminees</div>
          <div className="text-3xl font-semibold mt-2">{doneCount}</div>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="text-sm text-slate-400">En cours</div>
          <div className="text-3xl font-semibold mt-2">{inProgressCount}</div>
        </div>
      </div>

      <div className="mt-6">
        <ProgressChart data={chartData} />
      </div>

      <div className="mt-6 glass rounded-2xl p-4">
        <div className="text-sm text-slate-300 mb-2">Plans</div>
        {plans.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {plans.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-800 p-4 bg-slate-950/40">
                <div className="font-medium">Plan #{p.id}</div>
                <div className="text-sm text-slate-400">
                  {p.start_date} -> {p.end_date}
                </div>
                <div className="text-sm text-slate-400">{Number(p.hours_per_day).toFixed(1)}h/jour</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-slate-400">Aucun plan pour le moment. Cree-en un dans Planner.</div>
        )}
      </div>
    </div>
  );
}
