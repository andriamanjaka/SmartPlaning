import React, { useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import AIPlanner from "../components/AIPlanner";
import StudyCard from "../components/StudyCard";
import ConfirmDialog from "../components/ConfirmDialog";
import { getApiErrorMessage } from "../lib/errorMessage";

export default function Planner() {
  const [skills, setSkills] = useState([]);
  const [preview, setPreview] = useState(null);
  const [savedPlanId, setSavedPlanId] = useState(null);
  const [existingPlans, setExistingPlans] = useState([]);
  const [existingSessions, setExistingSessions] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deletingPlanId, setDeletingPlanId] = useState(null);
  const [confirmPlan, setConfirmPlan] = useState(null);
  const [error, setError] = useState("");

  async function loadSaved() {
    try {
      const { data } = await api.get("/planner");
      setExistingPlans(data.plans || []);
      setExistingSessions(data.sessions || []);
    } catch (e) {
      setError(getApiErrorMessage(e, "Erreur chargement plannings"));
    }
  }

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/skills");
      setSkills(data.skills || []);
      await loadSaved();
    })();
  }, []);

  const resourcesForSelected = useMemo(() => preview?.resources || null, [preview]);

  const sessionsByPlanId = useMemo(() => {
    const map = new Map();
    for (const s of existingSessions) {
      const key = s.plan_id;
      const arr = map.get(key) || [];
      arr.push(s);
      map.set(key, arr);
    }
    return map;
  }, [existingSessions]);

  async function savePlan() {
    setError("");
    if (!preview?.input) return;
    setSaving(true);
    try {
      const { input } = preview;
      const { data } = await api.post("/planner", {
        start_date: input.startDate,
        end_date: input.endDate,
        hours_per_day: Number(input.hoursPerDay),
        goals: input.goals,
      });
      setSavedPlanId(data.plan?.id || null);
      await loadSaved();
    } catch (e) {
      setError(getApiErrorMessage(e, "Erreur enregistrement"));
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(planId, session, nextStatus) {
    setError("");
    try {
      const { data } = await api.patch(`/planner/${planId}/sessions/${session.id}`, { status: nextStatus });
      setExistingSessions((prev) => prev.map((s) => (s.id === session.id ? data.session : s)));
    } catch (e) {
      setError(getApiErrorMessage(e, "Erreur mise a jour session"));
    }
  }

  function requestDelete(plan) {
    setConfirmPlan(plan);
  }

  async function confirmDelete() {
    const planId = confirmPlan?.id;
    if (!planId) return;
    setDeletingPlanId(planId);
    setError("");
    try {
      await api.delete(`/planner/${planId}`);
      if (savedPlanId === planId) setSavedPlanId(null);
      setConfirmPlan(null);
      // Optimistic UI; then refresh from server.
      setExistingPlans((prev) => prev.filter((p) => p.id !== planId));
      setExistingSessions((prev) => prev.filter((s) => s.plan_id !== planId));
      await loadSaved();
    } catch (e) {
      setError(getApiErrorMessage(e, "Erreur suppression"));
    } finally {
      setDeletingPlanId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-4">
      <ConfirmDialog
        open={!!confirmPlan}
        title={confirmPlan ? `Supprimer le plan #${confirmPlan.id}` : ""}
        description={
          confirmPlan
            ? `Sessions: ${(sessionsByPlanId.get(confirmPlan.id) || []).length}. Cette action est irreversible.`
            : ""
        }
        confirmText={deletingPlanId ? "Suppression..." : "Supprimer"}
        cancelText="Annuler"
        confirmVariant="danger"
        onCancel={() => (deletingPlanId ? null : setConfirmPlan(null))}
        onConfirm={() => (deletingPlanId ? null : confirmDelete())}
      />
      <AIPlanner skills={skills} onPreview={setPreview} />

      {preview?.sessions?.length ? (
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm text-slate-300">Apercu du planning</div>
              <div className="text-xs text-slate-400">{preview.sessions.length} sessions generees</div>
            </div>
            <button
              type="button"
              onClick={savePlan}
              disabled={saving}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60"
            >
              {saving ? "Sauvegarde..." : "Sauvegarder"}
            </button>
          </div>
          {error ? <div className="mt-3 text-sm text-rose-300">{error}</div> : null}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            {preview.sessions.slice(0, 10).map((s, idx) => (
              <StudyCard key={`${s.date}-${idx}`} session={s} />
            ))}
          </div>
          <div className="mt-3 text-xs text-slate-400">Apercu limite aux 10 premieres sessions.</div>
        </div>
      ) : null}

      {resourcesForSelected ? (
        <div className="glass rounded-2xl p-4">
          <div className="text-sm text-slate-300 mb-3">Ressources (suggestions)</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(resourcesForSelected).map(([skillId, list]) => {
              const skillName = skills.find((s) => String(s.id) === String(skillId))?.name || `Skill ${skillId}`;
              return (
                <div key={skillId} className="rounded-xl border border-slate-800 p-4 bg-slate-950/40">
                  <div className="font-medium">{skillName}</div>
                  <ul className="mt-2 text-sm text-slate-400 space-y-1">
                    {list.map((r, i) => (
                      <li key={i}>
                        <span className="text-slate-300">{r.type}:</span> {r.title}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm text-slate-300">Plannings sauvegardes</div>
            <div className="text-xs text-slate-400">Recuperes depuis la base</div>
          </div>
          <button
            type="button"
            onClick={loadSaved}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700"
          >
            Rafraichir
          </button>
        </div>
        {error ? <div className="mt-3 text-sm text-rose-300">{error}</div> : null}

        {existingPlans.length ? (
          <div className="mt-4 space-y-4">
            {existingPlans.map((p) => {
              const sessions = sessionsByPlanId.get(p.id) || [];
              const highlight = savedPlanId && p.id === savedPlanId;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-4 ${
                    highlight ? "border-emerald-600/50 bg-emerald-950/20" : "border-slate-800 bg-slate-950/30"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-medium">Plan #{p.id}</div>
                      <div className="text-sm text-slate-400">
                        {p.start_date} -> {p.end_date} - {Number(p.hours_per_day).toFixed(1)}h/jour
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-xs text-slate-400">{sessions.length} sessions</div>
                      <button
                        type="button"
                        onClick={() => requestDelete(p)}
                        disabled={deletingPlanId === p.id}
                        className="px-3 py-2 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-200 hover:bg-rose-950/60 disabled:opacity-60"
                        title="Supprimer ce planning"
                      >
                        {deletingPlanId === p.id ? "Suppression..." : "Supprimer"}
                      </button>
                    </div>
                  </div>

                  {sessions.length ? (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sessions.map((s) => (
                        <StudyCard
                          key={s.id}
                          session={s}
                          onStatusChange={(st) => updateStatus(p.id, s, st)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 text-sm text-slate-400">Aucune session pour ce plan.</div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 text-sm text-slate-400">Aucun planning sauvegarde pour le moment.</div>
        )}
      </div>
    </div>
  );
}
