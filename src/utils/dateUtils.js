import dayjs from "dayjs";

export function calculateDaysUntilNextBirthday(birthDate) {
  if (!birthDate) return null;

  const today = dayjs();
  const birthDay = dayjs(birthDate);

  if (!birthDay.isValid()) return null;

  const currentYear = today.year();
  let nextBirthday = birthDay.year(currentYear);
  if (nextBirthday.isBefore(today, "day")) {
    nextBirthday = birthDay.year(currentYear + 1);
  }

  return nextBirthday.diff(today, "day");
}

export function getBirthdayCountdownText(birthDate) {
  const days = calculateDaysUntilNextBirthday(birthDate);

  if (days === null) return "Unknown";

  if (days === 0) return "Today!";
  if (days === 1) return "Tomorrow!";

  return `${days} days`;
}
