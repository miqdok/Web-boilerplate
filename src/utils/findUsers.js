import { filterUsers } from "./filterUsers.js";

export function findUsers(users = [], field, value) {
  return filterUsers(users, { [field]: value });
}
