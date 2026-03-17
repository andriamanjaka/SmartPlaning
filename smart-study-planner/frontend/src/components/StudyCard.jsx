import React from "react";

const statusStyles = {
  todo: "border-slate-700 bg-slate-900/40",
  in_progress: "border-cyan-700 bg-cyan-950/30",
  done: "border-emerald-700 bg-emerald-950/30",
};

export default function StudyCard({ session, onStatusChange }) {
  return (
    <div className={`glass rounded-xl p-4 border ${statusStyles[session.status] || statusStyles.todo}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-slate-400">{session.date}</div>
          <div className="font-medium">{session.topic}</div>
          <div className="text-sm text-slate-400">{Number(session.duration).toFixed(1)}h</div>
        </div>
        <select
          value={session.status}
          onChange={(e) => onStatusChange?.(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-sm"
        >
          <option value="todo">a faire</option>
          <option value="in_progress">en cours</option>
          <option value="done">termine</option>
        </select>
      </div>
    </div>
  );
}

