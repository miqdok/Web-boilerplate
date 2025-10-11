const _ = window._;
import { PHONE_PREFIXES } from './formatUsers.js';

const STRING_FIELDS = [
  'full_name',
  'gender',
  'title',
  'course',
  'note',
  'state',
  'city',
  'country',
];

function validatePhone(value, country) {
  if (typeof value !== 'string') {
    return 'Phone must be a string.';
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return 'Phone must not be empty.';
  }

  const normalized = trimmed.replace(/[\s-]/g, '');

  if (!/^\+[0-9]{6,15}$/.test(normalized)) {
    return 'Phone must follow international format: +<code><number>.';
  }

  const prefix = PHONE_PREFIXES[country];
  if (prefix && !normalized.startsWith(`+${prefix}`)) {
    return `Phone must start with country code +${prefix}.`;
  }

  return null;
}

function validateSingleUser(user) {
  if (!user || typeof user !== 'object') {
    return { _error: 'User object must be provided.' };
  }

  const errors = {};

  _.forEach(STRING_FIELDS, (field) => {
    const value = user[field];

    if (typeof value !== 'string') {
      errors[field] = `${field} must be a string.`;
      return;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      errors[field] = `${field} must not be empty.`;
      return;
    }

    const firstChar = trimmed.charAt(0);
    const hasLetterCase = firstChar.toUpperCase() !== firstChar.toLowerCase();
    const startsWithUppercase = !hasLetterCase || firstChar === firstChar.toUpperCase();

    if (!startsWithUppercase) {
      errors[field] = `${field} must be a string starting with an uppercase letter.`;
    }
  });

  if (!_.isNumber(user.age) || !Number.isFinite(user.age)) {
    errors.age = 'Age must be a valid number.';
  }

  if (!user.email || !/\S+@\S+\.\S+/.test(user.email)) {
    errors.email = 'Invalid email format.';
  }

  if (!user.bg_color || !/^#[0-9a-fA-F]{6}$/.test(user.bg_color)) {
    errors.bg_color = 'Background color must be a hex string like #AABBCC.';
  }

  if (!_.isBoolean(user.favorite)) {
    errors.favorite = 'Favorite must be a boolean.';
  }

  const phoneError = validatePhone(user.phone, user.country);
  if (phoneError) {
    errors.phone = phoneError;
  }

  return errors;
}

export default function validateUsers(users, options = {}) {
  const { returnErrors = false } = options;
  const isArrayInput = Array.isArray(users);
  const usersArray = isArrayInput ? users : [users];

  const results = _.map(usersArray, validateSingleUser);
  const allValid = _.every(results, (errors) => _.isEmpty(errors));

  if (returnErrors) {
    return isArrayInput ? results : results[0];
  }

  return allValid;
}
