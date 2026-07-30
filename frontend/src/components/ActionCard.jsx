import { PriorityBadge } from "./PriorityBadge";
import { StatusBadge } from "./StatusBadge";
import { formatDate } from "../utils/date";

export function ActionCard({ action }) {
  return (
    <div className={`card ${action.is_overdue ? "border-rose-300 bg-rose-50/40" : ""}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-slate-900">{action.description}</h3>
          <p className="mt-2 text-sm text-slate-600">Responsable : {action.owner || "Non renseigné"}</p>
          <p className="text-sm text-slate-600">Échéance : {formatDate(action.due_date)}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <PriorityBadge priority={action.priority} />
          <StatusBadge status={action.status} />
        </div>
      </div>
    </div>
  );
}
