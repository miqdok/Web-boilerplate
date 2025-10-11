export default function calcUserMatchPercentage(users, predicate) {
  const matches = users.reduce(
    (count, user) => (predicate(user) ? count + 1 : count),
    0,
  );

  return Math.round((matches / users.length) * 100);
}
