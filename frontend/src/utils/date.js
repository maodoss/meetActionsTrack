export const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("fr-FR");
};

export const todayISO = () => new Date().toISOString().slice(0, 10);
