import React, { useState } from "react";
import api from "../lib/api";

export default function AIPlanner({ skills, onPreview }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [selected, setSelected] = useState([]);
  const [level, setLevel] = useState("beginner");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setError("");
    if (!startDate || !endDate || selected.length === 0) {
      setError("Renseigne les dates et au moins une competence.");
      return;
    }
    setLoading(true);
    try {
      const goals = selected.map((id) => ({ skill_id: id, level }));
      const { data } = await api.post("/ai/generate-plan", {
        start_date: startDate,
        end_date: endDate,
        hours_per_day: Number(hoursPerDay),
        goals,
      });
      onPreview?.({ ...data, input: { startDate, endDate, hoursPerDay, goals } });
    } catch (e) {
      setError(e?.response?.data?.error || "Erreur IA");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm text-slate-300">IA Planner</div>
          <div className="text-xs text-slate-400">Genere un planning optimise (logique interne par defaut)</div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-semibold disabled:opacity-60"
          type="button"
        >
          {loading ? "Generation..." : "Generer"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4">
        <label className="text-sm">
          <div className="text-slate-400 mb-1">Debut</div>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <div className="text-slate-400 mb-1">Fin</div>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <div className="text-slate-400 mb-1">Heures / jour</div>
          <input
            type="number"
            step="0.5"
            min="0.5"
            max="16"
            value={hoursPerDay}
            onChange={(e) => setHoursPerDay(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <div className="text-slate-400 mb-1">Niveau</div>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
          >
            <option value="beginner">debutant</option>
            <option value="intermediate">intermediaire</option>
            <option value="advanced">avance</option>
          </select>
        </label>
      </div>

      <div className="mt-4">
        <div className="text-sm text-slate-400 mb-2">Objectifs</div>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => {
            const active = selected.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() =>
                  setSelected((prev) =>
                    prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                  )
                }
                className={`px-3 py-2 rounded-xl text-sm border ${
                  active ? "bg-slate-800 border-slate-600" : "bg-slate-950 border-slate-800 hover:bg-slate-900"
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
      </div>

      {error ? <div className="mt-3 text-sm text-rose-300">{error}</div> : null}
    </div>
  );
}

