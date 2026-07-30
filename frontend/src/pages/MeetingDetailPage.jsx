import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { ActionForm } from "../components/ActionForm";
import { ActionCard } from "../components/ActionCard";
import { ExtractionPanel } from "../components/ExtractionPanel";
import { formatDate } from "../utils/date";

const emptyAction = {
  description: "",
  owner: "",
  owner_email: "",
  due_date: "",
  priority: "MEDIUM",
  status: "TODO",
};

export function MeetingDetailPage() {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [manualAction, setManualAction] = useState(emptyAction);
  const [editingActionId, setEditingActionId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadMeeting = async () => {
    try {
      const data = await api.getMeeting(meetingId);
      setMeeting(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadMeeting();
  }, [meetingId]);

  const createManualAction = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.createAction({
        ...manualAction,
        meeting_id: Number(meetingId),
      });
      setManualAction(emptyAction);
      setShowAddForm(false);
      await loadMeeting();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const runExtraction = async (mode) => {
    try {
      return await api.extractActions(meetingId, mode);
    } catch (err) {
      setError(err.message);
      return { message: err.message, actions: [] };
    }
  };

  const saveExtractedActions = async (actions) => {
    setBusy(true);
    setError("");
    try {
      await api.bulkCreateActions(meetingId, actions);
      await loadMeeting();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const removeAction = async (actionId) => {
    if (!window.confirm("Supprimer cette action ?")) return;
    await api.deleteAction(actionId);
    await loadMeeting();
  };

  const startEdit = (action) => {
    setEditingActionId(action.id);
    setManualAction({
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
    setBusy(true);
    try {
      await api.updateAction(editingActionId, manualAction);
      setEditingActionId(null);
      setManualAction(emptyAction);
      await loadMeeting();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteMeeting = async () => {
    if (!window.confirm("Supprimer ce compte rendu et toutes ses actions ?"))
      return;
    await api.deleteMeeting(meetingId);
    navigate("/meetings");
  };

  if (!meeting) {
    return <div className="card text-slate-500">Chargement...</div>;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="mb-2 text-sm text-slate-500">
            <Link to="/meetings" className="text-indigo-600">
              ← Retour
            </Link>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{meeting.title}</h2>
          <p className="text-slate-600">
            Réunion du {formatDate(meeting.meeting_date)}
          </p>
        </div>
        <button className="button-danger" onClick={deleteMeeting}>
          Supprimer le compte rendu
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="card">
        <h3 className="mb-3 text-lg font-semibold text-slate-900">
          Compte rendu
        </h3>
        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
          {meeting.content}
        </p>
      </div>

      <ExtractionPanel
        onExtract={runExtraction}
        onSave={saveExtractedActions}
        busy={busy}
      />

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Ajouter une action manuellement</h3>
          {!showAddForm && (
            <button className="button-primary" type="button" onClick={() => setShowAddForm(true)}>
              + Ajouter
            </button>
          )}
        </div>
        {showAddForm && (
          <ActionForm
            value={manualAction}
            onChange={setManualAction}
            onSubmit={createManualAction}
            onCancel={() => { setShowAddForm(false); setManualAction(emptyAction); }}
            submitLabel={busy ? "Enregistrement..." : "Ajouter l'action"}
          />
        )}
      </div>

      {editingActionId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">Modifier l'action</h3>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-700 text-xl leading-none"
                onClick={() => { setEditingActionId(null); setManualAction(emptyAction); }}
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-5">
              <ActionForm
                value={manualAction}
                onChange={setManualAction}
                onSubmit={saveEdit}
                onCancel={() => { setEditingActionId(null); setManualAction(emptyAction); }}
                submitLabel={busy ? "Enregistrement..." : "Mettre à jour"}
              />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            Actions liées
          </h3>
          <span className="text-sm text-slate-500">
            {meeting.actions.length} action(s)
          </span>
        </div>
        {meeting.actions.map((action) => (
          <div key={action.id} className="space-y-3">
            <ActionCard action={action} />
            <div className="flex gap-3">
              <button
                className="button-secondary"
                onClick={() => startEdit(action)}
              >
                Modifier
              </button>
              <button
                className="button-danger"
                onClick={() => removeAction(action.id)}
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
        {meeting.actions.length === 0 && (
          <div className="card text-slate-500">
            Aucune action liée à ce compte rendu.
          </div>
        )}
      </div>
    </section>
  );
}
