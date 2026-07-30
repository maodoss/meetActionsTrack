export function MeetingForm({ value, onChange, onSubmit, submitLabel = "Créer le compte rendu" }) {
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Titre</label>
        <input
          className="input"
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
        <input
          type="date"
          className="input"
          value={value.meeting_date}
          onChange={(event) => onChange({ ...value, meeting_date: event.target.value })}
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Contenu du compte rendu</label>
        <textarea
          className="textarea"
          rows="10"
          value={value.content}
          onChange={(event) => onChange({ ...value, content: event.target.value })}
          required
        />
      </div>
      <button className="button-primary" type="submit">{submitLabel}</button>
    </form>
  );
}
