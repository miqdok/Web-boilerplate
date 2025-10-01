import randomUserMock from './src/data/randomUserMock';
import additionalUsers from './src/data/additionalUsers';
import { formatUsers } from './src/utils/formatUsers';
import { validateUsers } from './src/utils/validateUsers';
import { filterUsers } from './src/utils/filterUsers';
import { sortUsers } from './src/utils/sortUsers';
import { findUsers } from './src/utils/findUsers';
import { calcUserMatchPercentage } from './src/utils/calcUserMatchPercentage';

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
console.log('[formatUsers]', processedUsers);

console.log('[validateUsers]', validateUsers(processedUsers));
console.log(
  '[validateUsers with showing each element errors]',
  validateUsers(processedUsers, { returnErrors: true }),
);

const germanUsers = filterUsers(processedUsers, {
  country: 'Germany',
  gender: 'Male',
});

console.log('[filterUsers] by Germany, Male example result:', germanUsers);

const oldestThree = sortUsers(processedUsers, 'age', 'desc').slice(0, 3);
console.log('[sortUsers] oldest 3:', oldestThree);

const foundUsers = findUsers(processedUsers, 'country', 'Germany');
console.log('[findUser] users from Germany:', foundUsers);

const ageOver40 = calcUserMatchPercentage(processedUsers, (user) => user.age > 40);
console.log('[calcUserMatchPercentage] older than 40:', ageOver40, '%');
