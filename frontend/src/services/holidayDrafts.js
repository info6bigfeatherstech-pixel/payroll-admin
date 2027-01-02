export const categories = ["National Holiday", "Festival Holiday", "Company Holiday", "Emergency Holiday", "Optional Holiday"];
export const scopes = ["All Employees", "Selected Departments", "Selected Employees"];

export function draftError(row) {
  if (!row.name.trim()) return "Enter a holiday name.";
  if (!row.from || !row.to || row.from > row.to) return "Choose a valid date range.";
  if (row.scope !== scopes[0] && !row.targets.length) return "Choose at least one department or employee.";
  return "";
}

export function filterDrafts(rows, { search, year, category, scope, from, to, pay }) {
  return rows.filter(row =>
    row.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (!category || category === row.category) && (!scope || scope === row.scope) &&
    (!pay || pay === row.pay) && (!from || row.to >= from) && (!to || row.from <= to) &&
    (!year || (row.from.slice(0, 4) <= year && row.to.slice(0, 4) >= year)));
}
