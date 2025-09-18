export function filterUsers(users = [], criteria = {}) {
  const entries = Object.entries(criteria).filter(
    ([, value]) => value !== null && value !== undefined && value !== ""
  );

  if (entries.length === 0) {
    return users.slice();
  }

  return users.filter((user) =>
    entries.every(([key, expected]) => user?.[key] === expected)
  );
}
