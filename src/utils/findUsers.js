import filterUsers from './filterUsers.js';

export default function findUsers(users = [], field, value) {
  return filterUsers(users, { [field]: value });
}
