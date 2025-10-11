import _ from "lodash";

export default function filterUsers(users = [], criteria = {}) {
  const entries = _.pickBy(
    criteria,
    (value) => value !== null && value !== undefined && value !== "",
  );

  if (_.isEmpty(entries)) {
    return users.slice();
  }

  return _.filter(users, (user) =>
    _.every(entries, (expected, key) => user && user[key] === expected),
  );
}
