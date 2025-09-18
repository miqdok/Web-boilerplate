const DATE_FIELDS = new Set(["b_date"]);
const NUMERIC_FIELDS = new Set(["age", "postcode"]);

export function sortUsers(users, sortBy = "full_name", direction = "asc") {
  const dir = direction === "desc" ? -1 : 1;

  const normalised = users.slice();

  normalised.sort((a, b) => {
    const valueA = a?.[sortBy];
    const valueB = b?.[sortBy];

    const comparison = compareValues(valueA, valueB, sortBy);
    return comparison * dir;
  });

  return normalised;
}

function compareValues(a, b, field) {
  if (DATE_FIELDS.has(field)) {
    const timeA = toTime(a);
    const timeB = toTime(b);
    return timeA === timeB ? 0 : timeA < timeB ? -1 : 1;
  }

  if (NUMERIC_FIELDS.has(field)) {
    const numA = Number(a);
    const numB = Number(b);
    if (!Number.isFinite(numA) && !Number.isFinite(numB)) return 0;
    if (!Number.isFinite(numA)) return -1;
    if (!Number.isFinite(numB)) return 1;
    return numA === numB ? 0 : numA < numB ? -1 : 1;
  }

  const stringA = toStringValue(a);
  const stringB = toStringValue(b);
  return stringA.localeCompare(stringB);
}

function toStringValue(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.toLowerCase();
  return String(value).toLowerCase();
}

function toTime(value) {
  if (value instanceof Date) return value.getTime();
  const date = new Date(value);
  const time = date.getTime();
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}
