import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { formatDate } from "../utils/date";
import { PriorityBadge } from "../components/PriorityBadge";
import { StatusBadge } from "../components/StatusBadge";

export function OverduePage() {
  const [actions, setActions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ owner: "", owner_email: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadActions = async () => {
    try {
      const data = await api.getActions();
      setActions(data.filter((action) => action.is_overdue));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadActions();
  }, []);

  const handleStartEdit = (action) => {
    setEditingId(action.id);
    setEditForm({
      owner: action.owner || "",
      owner_email: action.owner_email || "",
    });
  };

  const handleSaveEdit = async (actionId) => {
    setBusy(true);
    setError("");
    try {
      await api.updateAction(actionId, editForm);
      setEditingId(null);
      await loadActions();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRelancer = () => {
    alert("La relance par email automatique sera disponible très prochainement !");
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 text-sm text-slate-500">
            <Link to="/" className="text-indigo-600">← Retour au Dashboard</Link>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Actions en retard</h2>
          <p className="text-slate-600">
            Liste des actions actives arrivant à échéance dans moins de 24h ou dépassées.
          </p>
        </div>
      </div>

      {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <div className="grid gap-4">
        {actions.map((action) => (
          <div key={action.id} className="card border-rose-200 bg-rose-50/20 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2 flex-grow">
                <h3 className="text-lg font-semibold text-slate-900">{action.description}</h3>
                <p className="text-xs text-slate-500">Échéance : {formatDate(action.due_date)}</p>

                {editingId === action.id ? (
                  <div className="grid gap-3 pt-2 md:grid-cols-2 max-w-xl">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Responsable</label>
                      <input
                        className="input"
                        value={editForm.owner}
                        onChange={(e) => setEditForm({ ...editForm, owner: e.target.value })}
                        placeholder="Nom du responsable"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                      <input
                        type="email"
                        className="input"
                        value={editForm.owner_email}
                        onChange={(e) => setEditForm({ ...editForm, owner_email: e.target.value })}
                        placeholder="Ex: responsable@dizigroup.com"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-slate-700 pt-2 space-y-1">
                    <p>
                      <span className="font-semibold">Responsable : </span>
                      {action.owner || "Non renseigné"}
                    </p>
                    {action.owner_email && (
                      <p>
                        <span className="font-semibold">Email : </span>
                        {action.owner_email}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 md:items-end min-w-[120px]">
                <div className="flex gap-2">
                  <PriorityBadge priority={action.priority} />
                  <StatusBadge status={action.status} />
                </div>

                <div className="flex flex-col gap-2 w-full mt-4">
                  {editingId === action.id ? (
                    <div className="flex gap-2">
                      <button
                        className="button-primary text-xs py-1.5 flex-grow"
                        onClick={() => handleSaveEdit(action.id)}
                        disabled={busy}
                      >
                        Enregistrer
                      </button>
                      <button
                        className="button-secondary text-xs py-1.5"
                        onClick={() => setEditingId(null)}
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      className="button-secondary text-xs py-1.5 w-full"
                      onClick={() => handleStartEdit(action)}
                    >
                      Modifier responsable
                    </button>
                  )}
                  <button
                    className="button-primary bg-indigo-600 hover:bg-indigo-700 text-xs py-1.5 w-full"
                    onClick={handleRelancer}
                  >
                    Relancer
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {actions.length === 0 && !error && (
          <div className="card text-slate-500">Aucune action en retard. Félicitations !</div>
        )}
      </div>
    </section>
  );
}
