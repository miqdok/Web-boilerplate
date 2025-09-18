import { randomUserMock } from "./src/data/randomUserMock.js";
import { additionalUsers } from "./src/data/additionalUsers.js";
import { formatUsers } from "./src/utils/formatUsers.js";
import { validateUsers } from "./src/utils/validateUsers.js";
import { filterUsers } from "./src/utils/filterUsers.js";
import { sortUsers } from "./src/utils/sortUsers.js";
import { findUsers } from "./src/utils/findUsers.js";
import { calcUserMatchPercentage } from "./src/utils/calcUserMatchPercentage.js";

export {
  randomUserMock,
  additionalUsers,
  formatUsers,
  validateUsers,
  filterUsers,
  sortUsers,
  findUsers as findUser,
  calcUserMatchPercentage,
};

const processedUsers = formatUsers(randomUserMock, additionalUsers);
console.log("[formatUsers]", processedUsers);

console.log("[validateUsers]", validateUsers(processedUsers));
console.log(
  "[validateUsers with showing each element errors]",
  validateUsers(processedUsers, { returnErrors: true })
);

const germanUsers = filterUsers(processedUsers, {
  country: "Germany",
  gender: "Male",
});

console.log("[filterUsers] by Germany, Male example result:", germanUsers);

const oldestThree = sortUsers(processedUsers, "age", "desc").slice(0, 3);
console.log("[sortUsers] oldest 3:", oldestThree);

const foundUsers = findUsers(processedUsers, "country", "Germany");
console.log("[findUser] users from Germany:", foundUsers);

const ageOver40 = calcUserMatchPercentage(
  processedUsers,
  (user) => user.age > 40
);
console.log("[calcUserMatchPercentage] older than 40:", ageOver40, "%");
