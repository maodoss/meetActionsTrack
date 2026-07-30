import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/constants";

export function ActionForm({
  value,
  onChange,
  onSubmit,
  onCancel,
  submitLabel = "Enregistrer",
}) {
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          className="textarea"
          rows={3}
          value={value?.description || ""}
          onChange={(event) =>
            onChange({ ...value, description: event.target.value })
          }
          required
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Responsable <span className="text-rose-500">*</span>
          </label>
          <input
            className="input"
            value={value?.owner || ""}
            onChange={(event) =>
              onChange({ ...value, owner: event.target.value })
            }
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Email du responsable (optionnel)
          </label>
          <input
            type="email"
            className="input"
            value={value?.owner_email || ""}
            onChange={(event) =>
              onChange({ ...value, owner_email: event.target.value })
            }
            placeholder="Ex: abdou@dizigroup.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Échéance <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            className="input"
            value={value?.due_date || ""}
            onChange={(event) =>
              onChange({ ...value, due_date: event.target.value })
            }
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Priorité
          </label>
          <select
            className="select"
            value={value?.priority || "MEDIUM"}
            onChange={(event) =>
              onChange({ ...value, priority: event.target.value })
            }
          >
            {PRIORITY_OPTIONS.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Statut
          </label>
          <select
            className="select"
            value={value?.status || "TODO"}
            onChange={(event) =>
              onChange({ ...value, status: event.target.value })
            }
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex gap-3">
        <button className="button-primary" type="submit">
          {submitLabel}
        </button>
        {onCancel && (
          <button className="button-secondary" type="button" onClick={onCancel}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
