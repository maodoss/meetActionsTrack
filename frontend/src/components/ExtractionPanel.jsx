import { useState } from "react";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/constants";

const normalizeAction = (action) => ({
  description: action.description || "",
  owner: action.owner || "",
  owner_email: action.owner_email || "",
  due_date: action.due_date || "",
  priority: PRIORITY_OPTIONS.includes(action.priority)
    ? action.priority
    : "MEDIUM",
  status: STATUS_OPTIONS.includes(action.status) ? action.status : "TODO",
  missing_fields: action.missing_fields || [],
});

export function ExtractionPanel({ onExtract, onSave, busy }) {
  const [mode, setMode] = useState("manual");
  const [message, setMessage] = useState("Mode manuel disponible.");
  const [proposals, setProposals] = useState([]);

  const handleExtract = async () => {
    const result = await onExtract(mode);
    setMessage(result.message);
    setProposals((result.actions || []).map(normalizeAction));
  };

  const updateItem = (index, next) => {
    setProposals((current) =>
      current.map((item, currentIndex) =>
        currentIndex === index ? next : item,
      ),
    );
  };

  const removeItem = (index) => {
    setProposals((current) =>
      current.filter((_, currentIndex) => currentIndex !== index),
    );
  };

  const addEmpty = () => {
    setProposals((current) => [...current, normalizeAction({})]);
  };

  return (
    <div className="card space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Extraction d’actions
          </h3>
          <p className="text-sm text-slate-600">
            Le mode IA propose des actions pré-remplies, toujours validées
            manuellement avant enregistrement.
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="select"
            value={mode}
            onChange={(event) => setMode(event.target.value)}
          >
            <option value="manual">Manuel</option>
            <option value="ai">IA</option>
          </select>
          <button
            className="button-secondary"
            onClick={handleExtract}
            disabled={busy}
            type="button"
          >
            {mode === "ai" ? "Extraire avec l’IA" : "Préparer le mode manuel"}
          </button>
        </div>
      </div>

      <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
        {message}
      </p>

      <div className="space-y-3">
        {proposals.map((proposal, index) => (
          <div
            key={`proposal-${index}`}
            className={`rounded-2xl border p-4 ${proposal.missing_fields?.length > 0 ? "border-amber-300 bg-amber-50/40" : "border-slate-200"}`}
          >
            {proposal.missing_fields?.length > 0 && (
              <div className="mb-3 flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-medium text-amber-800">
                <span>⚠️</span>
                <span>
                  Champs manquants détectés :{" "}
                  {proposal.missing_fields
                    .map((f) => (f === "owner" ? "Responsable" : f === "due_date" ? "Échéance" : f))
                    .join(", ")}
                  . Veuillez les compléter avant d'enregistrer.
                </span>
              </div>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  className="textarea"
                  rows="2"
                  value={proposal.description}
                  onChange={(event) =>
                    updateItem(index, {
                      ...proposal,
                      description: event.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Responsable
                </label>
                <input
                  className="input"
                  value={proposal.owner}
                  onChange={(event) =>
                    updateItem(index, {
                      ...proposal,
                      owner: event.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Email du responsable (optionnel)
                </label>
                <input
                  type="email"
                  className="input"
                  value={proposal.owner_email || ""}
                  onChange={(event) =>
                    updateItem(index, {
                      ...proposal,
                      owner_email: event.target.value,
                    })
                  }
                  placeholder="Ex: abdou@dizigroup.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Échéance
                </label>
                <input
                  type="date"
                  className="input"
                  value={proposal.due_date}
                  onChange={(event) =>
                    updateItem(index, {
                      ...proposal,
                      due_date: event.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Priorité
                </label>
                <select
                  className="select"
                  value={proposal.priority}
                  onChange={(event) =>
                    updateItem(index, {
                      ...proposal,
                      priority: event.target.value,
                    })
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
                  value={proposal.status}
                  onChange={(event) =>
                    updateItem(index, {
                      ...proposal,
                      status: event.target.value,
                    })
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
            <div className="mt-3 flex justify-end">
              <button
                className="button-danger"
                type="button"
                onClick={() => removeItem(index)}
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button className="button-secondary" type="button" onClick={addEmpty}>
          Ajouter une action
        </button>
        <button
          className="button-primary"
          type="button"
          onClick={async () => {
            const success = await onSave(
              proposals.filter((item) => item.description.trim().length >= 3)
            );
            if (success !== false) {
              setProposals([]);
              setMessage("Mode manuel disponible.");
            }
          }}
          disabled={busy || proposals.length === 0}
        >
          Valider et enregistrer
        </button>
      </div>
    </div>
  );
}
