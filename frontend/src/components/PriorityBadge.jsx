const styles = {
  HIGH: "bg-rose-100 text-rose-800",
  MEDIUM: "bg-amber-100 text-amber-800",
  LOW: "bg-sky-100 text-sky-800",
};

export function PriorityBadge({ priority }) {
  return <span className={`badge ${styles[priority] || styles.MEDIUM}`}>{priority}</span>;
}
