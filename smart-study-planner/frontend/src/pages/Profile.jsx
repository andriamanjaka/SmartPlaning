import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

export default function Profile() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [photo, setPhoto] = useState(user?.photo || "");
  const [status, setStatus] = useState("");

  async function save(e) {
    e.preventDefault();
    setStatus("");
    await api.patch("/auth/me", { name, photo: photo ? photo : null });
    await refresh();
    setStatus("Profil mis a jour.");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="glass rounded-2xl p-6">
        <div className="text-xl font-semibold">Profil</div>
        <div className="text-sm text-slate-400">Mets a jour ton nom et une photo (URL).</div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-800 p-4 bg-slate-950/40">
            <div className="text-xs text-slate-400">XP</div>
            <div className="text-2xl font-semibold">{user?.xp ?? 0}</div>
          </div>
          <div className="rounded-xl border border-slate-800 p-4 bg-slate-950/40">
            <div className="text-xs text-slate-400">Streak</div>
            <div className="text-2xl font-semibold">{user?.streak_current ?? 0}</div>
          </div>
          <div className="rounded-xl border border-slate-800 p-4 bg-slate-950/40">
            <div className="text-xs text-slate-400">Meilleur streak</div>
            <div className="text-2xl font-semibold">{user?.streak_best ?? 0}</div>
          </div>
        </div>
        <form onSubmit={save} className="mt-5 space-y-3">
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Nom"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2"
            placeholder="Photo (URL)"
            value={photo}
            onChange={(e) => setPhoto(e.target.value)}
          />
          <button className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700" type="submit">
            Enregistrer
          </button>
          {status ? <div className="text-sm text-emerald-300">{status}</div> : null}
        </form>
      </div>
    </div>
  );
}
