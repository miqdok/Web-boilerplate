import { findUsers } from "../utils/findUsers.js";

let teachers = [];
let favorites = new Set();
let filteredTeachers = [];

export function getTeachers() {
  return teachers;
}

export function getFavorites() {
  return favorites;
}

export function getFilteredTeachers() {
  return filteredTeachers;
}

export function setTeachers(newTeachers) {
  teachers = newTeachers;
}

export function setFilteredTeachers(newFiltered) {
  filteredTeachers = newFiltered;
}

export function toggleFavorite(teacherId) {
  const wasFavorite = favorites.has(teacherId);
  if (wasFavorite) {
    favorites.delete(teacherId);
  } else {
    favorites.add(teacherId);
  }
  localStorage.setItem("favorites", JSON.stringify([...favorites]));
  return !wasFavorite;
}

export function isFavorite(teacherId) {
  return favorites.has(teacherId);
}

export function loadFavorites() {
  const saved = localStorage.getItem("favorites");
  if (saved) {
    favorites = new Set(JSON.parse(saved));
  }
}

export function addTeacher(newTeacher) {
  teachers.push(newTeacher);
  const customTeachers = teachers.filter((t) => t.id.startsWith("teacher_"));
  localStorage.setItem("customTeachers", JSON.stringify(customTeachers));
}

export function loadCustomTeachers() {
  const saved = localStorage.getItem("customTeachers");
  if (saved) {
    const customTeachers = JSON.parse(saved);
    teachers.push(
      ...customTeachers.map((t) => ({
        ...t,
        name: t.full_name ? t.full_name.split(" ")[0] : "Unknown",
        surname: t.full_name
          ? t.full_name.split(" ").slice(1).join(" ")
          : "Unknown",
      }))
    );
  }
}
