import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { formatDate } from "../utils/date";

export function MeetingsPage() {
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getMeetings().then(setMeetings).catch((err) => setError(err.message));
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Comptes rendus</h2>
          <p className="text-slate-600">Liste des réunions enregistrées et accès au détail des actions.</p>
        </div>
        <Link className="button-primary" to="/meetings/new">Créer un compte rendu</Link>
      </div>
      {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      <div className="grid gap-4">
        {meetings.map((meeting) => (
          <Link key={meeting.id} to={`/meetings/${meeting.id}`} className="card transition hover:border-indigo-300 hover:shadow-md">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{meeting.title}</h3>
                <p className="text-sm text-slate-600">Date : {formatDate(meeting.meeting_date)}</p>
              </div>
              <span className="text-sm text-indigo-600">Voir le détail →</span>
            </div>
          </Link>
        ))}
        {meetings.length === 0 && !error && (
          <div className="card text-slate-500">Aucun compte rendu pour le moment.</div>
        )}
      </div>
    </section>
  );
}
