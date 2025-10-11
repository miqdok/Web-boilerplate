import _ from 'lodash';

const COURSES = [
  'Mathematics',
  'Physics',
  'English',
  'Computer Science',
  'Dancing',
  'Chess',
  'Biology',
  'Chemistry',
  'Law',
  'Art',
  'Medicine',
  'Statistics',
];

export const PHONE_PREFIXES = {
  Australia: '61',
  Canada: '1',
  Denmark: '45',
  Finland: '358',
  France: '33',
  Germany: '49',
  Iran: '98',
  Ireland: '353',
  Netherlands: '31',
  'New Zealand': '64',
  Norway: '47',
  Spain: '34',
  Switzerland: '41',
  Turkey: '90',
  Ukraine: '380',
  'United States': '1',
};

const DEFAULT_TIMEZONE = {
  offset: '+0:00',
  description: 'Unknown',
};

let generatedIdCounter = 1;

function logFallback(event, details = {}) {
  if (!_.isEmpty(details)) {
    // eslint-disable-next-line no-console
    console.debug(`[formatUsers:fallback] ${event}`, details);
  } else {
    // eslint-disable-next-line no-console
    console.debug(`[formatUsers:fallback] ${event}`);
  }
}

function isValidString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function capitalize(word) {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function getRandomItem(array) {
  if (!Array.isArray(array) || array.length === 0) return '';
  return _.sample(array);
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomDate() {
  const start = new Date(1940, 0, 1).getTime();
  const end = new Date(1998, 11, 31).getTime();
  return new Date(start + Math.random() * (end - start));
}

function calculateAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }

  return age;
}

function getRandomColor() {
  const hex = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0');
  return `#${hex}`;
}

function normalizePhoneNumber(phone, country) {
  if (!isValidString(phone)) return null;

  const digitsOnly = phone.replace(/\D+/g, '');
  if (!digitsOnly) return null;

  const prefix = PHONE_PREFIXES[country];
  if (!prefix) {
    return `+${digitsOnly}`;
  }

  let national = digitsOnly;

  if (national.startsWith('00')) {
    national = national.slice(2);
  }

  if (national.startsWith(prefix)) {
    national = national.slice(prefix.length);
  }

  national = national.replace(/^0+/, '');

  if (national.length < 6) {
    national = digitsOnly.slice(-6);
  }

  return `+${prefix}${national}`;
}

function generatePhoneNumber(country) {
  const prefix = PHONE_PREFIXES[country];
  const randomDigits = String(getRandomNumber(10000000, 99999999));
  return prefix ? `+${prefix}${randomDigits}` : `+${randomDigits}`;
}

function finalizeUser(user) {
  const gender = user.gender || 'Unknown';
  const title = user.title || 'Mr';
  const fullName = user.full_name || 'Unknown Person';
  const city = user.city || 'Unknown City';
  const state = user.state || 'Unknown State';
  const country = user.country || 'Unknown Country';
  const coordinates = user.coordinates || { latitude: '0', longitude: '0' };
  const timezone = user.timezone || { ...DEFAULT_TIMEZONE };
  const course = isValidString(user.course)
    ? user.course
    : getRandomItem(COURSES);
  const bgColor = isValidString(user.bg_color) && /^#[0-9a-fA-F]{6}$/.test(user.bg_color)
    ? user.bg_color
    : getRandomColor();
  const note = isValidString(user.note) ? user.note : 'Note Pending';
  const favorite = Boolean(user.favorite);
  const pictureLarge = isValidString(user.picture_large)
    ? user.picture_large
    : 'https://randomuser.me/api/portraits/men/0.jpg';
  const pictureThumbnail = isValidString(user.picture_thumbnail)
    ? user.picture_thumbnail
    : 'https://randomuser.me/api/portraits/thumb/men/0.jpg';

  return {
    gender,
    title,
    full_name: fullName,
    city,
    state,
    country,
    postcode: user.postcode ?? null,
    coordinates,
    timezone,
    email: user.email,
    b_date: user.b_date,
    age: user.age,
    phone: user.phone,
    picture_large: pictureLarge,
    picture_thumbnail: pictureThumbnail,
    id: user.id,
    favorite,
    course,
    bg_color: bgColor,
    note,
  };
}

function formatLocation(value) {
  if (!value || typeof value !== 'string') return null;
  return value
    .trim()
    .split(/\s+/)
    .map((part) => part.split('-').map(capitalize).join('-'))
    .join(' ');
}

function normalizeUser(rawUser = {}) {
  let fullName = rawUser.full_name;
  if (!fullName && rawUser.name) {
    if (rawUser.name.full) {
      fullName = rawUser.name.full;
    } else if (rawUser.name.first || rawUser.name.last) {
      const first = rawUser.name.first || '';
      const last = rawUser.name.last || '';
      fullName = `${first} ${last}`.trim();
    }
  }

  if (fullName) {
    fullName = fullName
      .trim()
      .split(/\s+/)
      .map((part) => part.split('-').map(capitalize).join('-'))
      .join(' ');
  }

  const gender = rawUser.gender ? capitalize(rawUser.gender.trim()) : null;
  const title = rawUser.title || (rawUser.name && rawUser.name.title);
  const cleanTitle = title ? capitalize(title.trim()) : null;

  const city = rawUser.city || (rawUser.location && rawUser.location.city);
  const state = rawUser.state || (rawUser.location && rawUser.location.state);
  const country = rawUser.country || (rawUser.location && rawUser.location.country);
  const postcode = rawUser.postcode || (rawUser.location && rawUser.location.postcode);

  let coordinates = rawUser.coordinates || (rawUser.location && rawUser.location.coordinates);
  if (!coordinates || typeof coordinates !== 'object') {
    logFallback('coordinates_missing', { received: coordinates });
    coordinates = { latitude: '0', longitude: '0' };
  } else {
    if (!coordinates.latitude) {
      logFallback('latitude_missing', { received: coordinates.latitude });
      coordinates.latitude = '0';
    }
    if (!coordinates.longitude) {
      logFallback('longitude_missing', { received: coordinates.longitude });
      coordinates.longitude = '0';
    }
  }

  let timezone = rawUser.timezone || (rawUser.location && rawUser.location.timezone);
  if (!timezone || typeof timezone !== 'object') {
    logFallback('timezone_missing', { received: timezone });
    timezone = { ...DEFAULT_TIMEZONE };
  } else {
    if (!timezone.offset) {
      logFallback('timezone_offset_missing', { received: timezone.offset });
      timezone.offset = DEFAULT_TIMEZONE.offset;
    }
    if (!timezone.description) {
      logFallback('timezone_description_missing', {
        received: timezone.description,
      });
      timezone.description = DEFAULT_TIMEZONE.description;
    }
  }

  const birthDateRaw = rawUser.b_date || rawUser.b_day || (rawUser.dob && rawUser.dob.date);
  let birthDate;
  if (birthDateRaw) {
    const parsed = new Date(birthDateRaw);
    if (!Number.isNaN(parsed.getTime())) {
      birthDate = parsed.toISOString();
    } else {
      logFallback('birth_date_invalid', { received: birthDateRaw });
      birthDate = getRandomDate().toISOString();
    }
  } else {
    logFallback('birth_date_missing', { received: birthDateRaw });
    birthDate = getRandomDate().toISOString();
  }

  let age = rawUser.age || (rawUser.dob && rawUser.dob.age);
  if (typeof age !== 'number' || Number.isNaN(age) || age < 0) {
    if (birthDate) {
      age = calculateAge(birthDate);
    } else {
      age = getRandomNumber(22, 65);
      logFallback('age_generated', {
        generated: age,
        receivedAge: rawUser.age,
      });
    }
  }

  let { email } = rawUser;
  if (!email || !email.includes('@')) {
    if (fullName) {
      const safeName = fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '.')
        .replace(/^\\.|\\.$/, '');
      if (safeName) {
        email = `${safeName}@example.com`;
        logFallback('email_generated_from_name', { email });
      } else {
        email = `user${generatedIdCounter}.${getRandomNumber(
          100,
          999,
        )}@example.com`;
        logFallback('email_random_generated', { email });
      }
    } else {
      email = `user${generatedIdCounter}.${getRandomNumber(
        100,
        999,
      )}@example.com`;
      logFallback('email_random_generated', { email });
    }
  } else {
    email = email.trim().toLowerCase();
  }

  const phoneSource = rawUser.phone || rawUser.cell;
  let phone = normalizePhoneNumber(phoneSource, country);
  if (!phone) {
    phone = generatePhoneNumber(country);
    logFallback('phone_generated', { country, received: phoneSource, phone });
  }

  let pictureLarge = rawUser.picture_large || (rawUser.picture && rawUser.picture.large);
  if (!isValidString(pictureLarge)) {
    const folder = gender && gender.toLowerCase() === 'female' ? 'women' : 'men';
    const index = Math.floor(Math.random() * 90);
    pictureLarge = `https://randomuser.me/api/portraits/${folder}/${index}.jpg`;
    logFallback('picture_large_generated', { gender, url: pictureLarge });
  } else {
    pictureLarge = pictureLarge.trim();
  }

  let pictureThumbnail = rawUser.picture_thumbnail
    || (rawUser.picture && rawUser.picture.thumbnail);
  if (!isValidString(pictureThumbnail)) {
    const folder = gender && gender.toLowerCase() === 'female' ? 'women' : 'men';
    const index = Math.floor(Math.random() * 90);
    pictureThumbnail = `https://randomuser.me/api/portraits/thumb/${folder}/${index}.jpg`;
    logFallback('picture_thumbnail_generated', {
      gender,
      url: pictureThumbnail,
    });
  } else {
    pictureThumbnail = pictureThumbnail.trim();
  }

  let { id } = rawUser;
  if (id && typeof id === 'object') {
    const parts = [id.name, id.value].filter(isValidString);
    id = parts.join('') || id.value || id.id;
  }
  if (id && typeof id === 'string') {
    id = id.trim();
    if (!id || /undefined|null|nan/i.test(id)) {
      id = null;
    }
  }
  if (!id) {
    id = rawUser.uuid || rawUser.userId;
  }
  if (!id || !isValidString(id)) {
    id = `user_${generatedIdCounter}`;
    generatedIdCounter += 1;
    logFallback('id_generated', { generated: id });
  } else {
    id = String(id).trim();
  }

  let { course } = rawUser;
  if (!isValidString(course)) {
    course = getRandomItem(COURSES);
    logFallback('course_randomized', { course });
  } else {
    const trimmed = course.trim();
    const match = COURSES.find(
      (item) => item.toLowerCase() === trimmed.toLowerCase(),
    );
    if (match) {
      course = match;
    } else {
      course = trimmed
        .split(/\s+/)
        .map((part) => part.split('-').map(capitalize).join('-'))
        .join(' ');
    }
  }

  let bgColor = rawUser.bg_color;
  if (!isValidString(bgColor) || !/^#[0-9a-fA-F]{6}$/.test(bgColor.trim())) {
    bgColor = getRandomColor();
    logFallback('bg_color_generated', {
      color: bgColor,
      received: rawUser.bg_color,
    });
  } else {
    bgColor = bgColor.trim();
  }

  let { note } = rawUser;
  if (!isValidString(note)) {
    note = 'Note Pending';
    logFallback('note_default', { received: rawUser.note });
  } else {
    const trimmed = note.trim();
    note = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  }

  const favorite = Boolean(rawUser.favorite);

  return {
    gender,
    title: cleanTitle,
    full_name: fullName,
    city: city ? formatLocation(city) : null,
    state: state ? formatLocation(state) : null,
    country: country ? formatLocation(country) : null,
    postcode: postcode || null,
    coordinates,
    timezone,
    email,
    b_date: birthDate,
    age,
    phone,
    picture_large: pictureLarge,
    picture_thumbnail: pictureThumbnail,
    id,
    favorite,
    course,
    bg_color: bgColor,
    note,
  };
}

function mergeUsers(primary, secondary) {
  const merged = _.merge({}, secondary, primary);

  if (secondary.id && !secondary.id.startsWith('user_')) {
    merged.id = secondary.id;
  } else if (primary.id && !primary.id.startsWith('user_')) {
    merged.id = primary.id;
  } else if (secondary.id) {
    merged.id = secondary.id;
  } else {
    merged.id = primary.id;
  }

  return merged;
}

function removeDuplicates(users, events = []) {
  const result = [];
  const seenIds = new Map();
  const seenEmails = new Map();
  const seenNames = new Map();

  _.forEach(users, (user) => {
    const idKey = user.id ? user.id.toLowerCase() : null;
    const emailKey = user.email ? user.email.toLowerCase() : null;
    const nameKey = user.full_name ? user.full_name.toLowerCase() : null;

    let existingIndex = null;
    let matchedBy = null;

    if (idKey && seenIds.has(idKey)) {
      existingIndex = seenIds.get(idKey);
      matchedBy = `id:${idKey}`;
    } else if (emailKey && seenEmails.has(emailKey)) {
      existingIndex = seenEmails.get(emailKey);
      matchedBy = `email:${emailKey}`;
    } else if (nameKey && seenNames.has(nameKey)) {
      existingIndex = seenNames.get(nameKey);
      matchedBy = `name:${nameKey}`;
    }

    if (existingIndex !== null) {
      const existing = result[existingIndex];
      const merged = mergeUsers(existing, user);

      events.push({
        matchedBy,
        previous: {
          id: existing.id,
          email: existing.email,
          full_name: existing.full_name,
        },
        incoming: { id: user.id, email: user.email, full_name: user.full_name },
        kept: {
          id: merged.id,
          email: merged.email,
          full_name: merged.full_name,
        },
      });

      result[existingIndex] = merged;
    } else {
      const newIndex = result.length;
      result.push(user);

      if (idKey) seenIds.set(idKey, newIndex);
      if (emailKey) seenEmails.set(emailKey, newIndex);
      if (nameKey) seenNames.set(nameKey, newIndex);
    }
  });

  return result;
}

export default function formatUsers(randomUserMock = [], additionalUsers = []) {
  // eslint-disable-next-line no-console
  console.log('[formatUsers] randomUserMock', randomUserMock.length);
  // eslint-disable-next-line no-console
  console.log('[formatUsers] additionalUsers', additionalUsers.length);

  const allUsers = _.compact([
    Array.isArray(randomUserMock) ? randomUserMock : [],
    Array.isArray(additionalUsers) ? additionalUsers : [],
  ]).flat();

  const normalizedUsers = _.map(allUsers, normalizeUser);
  const dedupeEvents = [];
  const dedupedUsers = removeDuplicates(normalizedUsers, dedupeEvents);
  const finalUsers = _.map(dedupedUsers, finalizeUser);

  if (dedupeEvents.length) {
    _.forEach(dedupeEvents, (event) => {
      // eslint-disable-next-line no-console
      console.log(
        '[formatUsers] merged duplicate',
        `matched=${event.matchedBy}`,
        `kept="${event.kept.full_name || 'unknown'}"(${
          event.kept.id || 'no-id'
        })`,
        `incoming="${event.incoming.full_name || 'unknown'}"(${
          event.incoming.id || 'no-id'
        })`,
      );
    });
  }

  return finalUsers;
}
