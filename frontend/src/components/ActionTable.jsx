import { PriorityBadge } from "./PriorityBadge";
import { StatusBadge } from "./StatusBadge";
import { STATUS_OPTIONS } from "../utils/constants";
import { formatDate } from "../utils/date";

export function ActionTable({ actions, onStatusChange, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Responsable</th>
              <th className="px-4 py-3 font-medium">Échéance</th>
              <th className="px-4 py-3 font-medium">Priorité</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Compte rendu</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {actions.map((action) => (
              <tr key={action.id} className={action.is_overdue ? "bg-rose-50/50" : "bg-white"}>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-800">{action.description}</div>
                  {action.is_overdue && <div className="mt-1 text-xs text-rose-700">En retard</div>}
                </td>
                <td className="px-4 py-3 text-slate-700">{action.owner || "Non renseigné"}</td>
                <td className="px-4 py-3 text-slate-700">{formatDate(action.due_date)}</td>
                <td className="px-4 py-3"><PriorityBadge priority={action.priority} /></td>
                <td className="px-4 py-3">
                  {onStatusChange ? (
                    <select
                      className="select"
                      value={action.status}
                      onChange={(event) => onStatusChange(action, event.target.value)}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge status={action.status} />
                  )}
                </td>
                <td className="px-4 py-3 text-slate-700">{action.meeting_title || `#${action.meeting_id}`}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button className="button-secondary" onClick={() => onEdit(action)}>Modifier</button>
                    <button className="button-danger" onClick={() => onDelete(action)}>Supprimer</button>
                  </div>
                </td>
              </tr>
            ))}
            {actions.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-10 text-center text-slate-500">Aucune action à afficher.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
