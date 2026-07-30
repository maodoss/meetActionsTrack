const styles = {
  TODO: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-amber-100 text-amber-800",
  DONE: "bg-emerald-100 text-emerald-800",
  BLOCKED: "bg-rose-100 text-rose-800",
};

export function StatusBadge({ status }) {
  return <span className={`badge ${styles[status] || styles.TODO}`}>{status}</span>;
}
