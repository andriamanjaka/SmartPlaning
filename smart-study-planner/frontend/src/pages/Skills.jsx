import React, { useEffect, useState } from "react";
import api from "../lib/api";

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState(3);
  const [error, setError] = useState("");

  async function load() {
    const { data } = await api.get("/skills");
    setSkills(data.skills || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createSkill(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/skills", { name, description, difficulty: Number(difficulty) });
      setName("");
      setDescription("");
      setDifficulty(3);
      await load();
    } catch (err) {
      setError(err?.response?.data?.error || "Erreur");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="md:col-span-2 glass rounded-2xl p-4">
        <div className="text-sm text-slate-300 mb-3">Competences</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {skills.map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-800 p-4 bg-slate-950/40">
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium">{s.name}</div>
                <div className="text-xs text-slate-300 bg-slate-800 px-2 py-1 rounded-lg">diff {s.difficulty}</div>
              </div>
              <div className="text-sm text-slate-400 mt-2">{s.description}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="text-sm text-slate-300 mb-3">Ajouter</div>
        <form onSubmit={createSkill} className="space-y-3">
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Nom"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <textarea
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 min-h-28"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <label className="text-sm">
            <div className="text-slate-400 mb-1">Difficulte (1-5)</div>
            <input
              type="number"
              min="1"
              max="5"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            />
          </label>
          {error ? <div className="text-sm text-rose-300">{error}</div> : null}
          <button type="submit" className="w-full px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700">
            Creer
          </button>
        </form>
      </div>
    </div>
  );
}

