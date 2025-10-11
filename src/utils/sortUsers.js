import _ from 'lodash';

export default function sortUsers(users, sortBy = 'full_name', direction = 'asc') {
  return _.orderBy(
    users,
    [(user) => user && user[sortBy]],
    [direction === 'desc' ? 'desc' : 'asc']
  );
}
