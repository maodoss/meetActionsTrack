import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { MeetingForm } from "../components/MeetingForm";

const initialState = {
  title: "",
  meeting_date: new Date().toISOString().slice(0, 10),
  content: "",
};

export function NewMeetingPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const meeting = await api.createMeeting(form);
      navigate(`/meetings/${meeting.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Nouveau compte rendu</h2>
        <p className="text-slate-600">Saisissez un compte rendu libre, puis ajoutez ou extrayez les actions associées.</p>
      </div>
      {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      <div className="card">
        <MeetingForm
          value={form}
          onChange={setForm}
          onSubmit={handleSubmit}
          submitLabel={saving ? "Création..." : "Créer le compte rendu"}
        />
      </div>
    </section>
  );
}
