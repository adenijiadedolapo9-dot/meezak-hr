
export function formatDate(date) {
  if (!date) return "";

  const preferences = JSON.parse(
    localStorage.getItem("meezak-preferences")
  ) || { dateFormat: "DD/MM/YYYY" };

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const day = String(parsedDate.getDate()).padStart(2, "0");
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const year = parsedDate.getFullYear();

  switch (preferences.dateFormat) {
    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;

    case "YYYY-MM-DD":
      return `${year}-${month}-${day}`;

    default:
      return `${day}/${month}/${year}`;
  }
}
