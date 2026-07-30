import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { ActionTable } from "../components/ActionTable";
import { ActionForm } from "../components/ActionForm";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/constants";

const emptyEdit = { description: "", owner: "", owner_email: "", due_date: "", priority: "MEDIUM", status: "TODO" };

export function DashboardPage() {
  const [actions, setActions] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [filters, setFilters] = useState({ status: "", owner: "", priority: "" });
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(emptyEdit);

  const loadData = async () => {
    try {
      const [actionsData, meetingsData] = await Promise.all([api.getActions(), api.getMeetings()]);
      const meetingMap = Object.fromEntries(meetingsData.map((meeting) => [meeting.id, meeting.title]));
      setMeetings(meetingsData);
      setActions(actionsData.map((action) => ({ ...action, meeting_title: meetingMap[action.meeting_id] })));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const owners = useMemo(
    () => [...new Set(actions.map((action) => action.owner).filter(Boolean))],
    [actions]
  );

  const filteredActions = useMemo(
    () =>
      actions.filter((action) => {
        if (filters.status && action.status !== filters.status) return false;
        if (filters.owner && action.owner !== filters.owner) return false;
        if (filters.priority && action.priority !== filters.priority) return false;
        return true;
      }),
    [actions, filters]
  );

  const handleStatusChange = async (action, status) => {
    await api.updateAction(action.id, { status });
    await loadData();
  };

  const handleDelete = async (action) => {
    if (!window.confirm(`Supprimer l’action « ${action.description} » ?`)) return;
    await api.deleteAction(action.id);
    await loadData();
  };

  const startEdit = (action) => {
    setEditing(action);
    setEditForm({
      description: action.description,
      owner: action.owner || "",
      owner_email: action.owner_email || "",
      due_date: action.due_date || "",
      priority: action.priority,
      status: action.status,
    });
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    await api.updateAction(editing.id, editForm);
    setEditing(null);
    setEditForm(emptyEdit);
    await loadData();
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-600">Vue globale des actions, filtres multicritères et mise à jour rapide du statut.</p>
      </div>

      {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <div className="text-sm text-slate-500">Actions totales</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{actions.length}</div>
        </div>
        <Link to="/overdue" className="card transition hover:border-rose-300 hover:shadow-md block">
          <div className="text-sm text-slate-500">En retard</div>
          <div className="mt-2 text-3xl font-bold text-rose-700">{actions.filter((action) => action.is_overdue).length}</div>
        </Link>
        <div className="card">
          <div className="text-sm text-slate-500">Comptes rendus</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{meetings.length}</div>
        </div>
      </div>

      <div className="card">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Filtre statut</label>
            <select className="select" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
              <option value="">Tous</option>
              {STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Filtre responsable</label>
            <select className="select" value={filters.owner} onChange={(event) => setFilters({ ...filters, owner: event.target.value })}>
              <option value="">Tous</option>
              {owners.map((owner) => <option key={owner} value={owner}>{owner}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Filtre priorité</label>
            <select className="select" value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}>
              <option value="">Toutes</option>
              {PRIORITY_OPTIONS.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
            </select>
          </div>
        </div>
      </div>

      <ActionTable actions={filteredActions} onStatusChange={handleStatusChange} onEdit={startEdit} onDelete={handleDelete} />

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">Modifier l'action</h3>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-700 text-xl leading-none"
                onClick={() => { setEditing(null); setEditForm(emptyEdit); }}
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-5">
              <ActionForm
                value={editForm}
                onChange={setEditForm}
                onSubmit={saveEdit}
                onCancel={() => { setEditing(null); setEditForm(emptyEdit); }}
                submitLabel="Mettre à jour"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
