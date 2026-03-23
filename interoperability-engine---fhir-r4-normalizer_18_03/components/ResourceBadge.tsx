
import React from 'react';

const colors: Record<string, string> = {
  Patient: 'bg-blue-900/40 text-blue-300 border-blue-700',
  Observation: 'bg-emerald-900/40 text-emerald-300 border-emerald-700',
  Condition: 'bg-amber-900/40 text-amber-300 border-amber-700',
  Encounter: 'bg-purple-900/40 text-purple-300 border-purple-700',
  MedicationRequest: 'bg-rose-900/40 text-rose-300 border-rose-700',
  Practitioner: 'bg-cyan-900/40 text-cyan-300 border-cyan-700',
  Organization: 'bg-slate-900/40 text-slate-300 border-slate-700',
};

const ResourceBadge: React.FC<{ type: string; count?: number }> = ({ type, count }) => {
  const colorClass = colors[type] || 'bg-slate-800 text-slate-400 border-slate-600';
  return (
    <span className={`px-2 py-1 rounded border text-xs font-medium flex items-center gap-1.5 ${colorClass}`}>
      {type} {count !== undefined && <span className="opacity-60 bg-white/10 px-1 rounded">{count}</span>}
    </span>
  );
};

export default ResourceBadge;
