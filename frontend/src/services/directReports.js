export function directReports(people, managerId) {
  if (!managerId) return [];
  return people.filter(person => person.isActive && person.id !== managerId &&
    person.reportingManager?.id === managerId);
}
