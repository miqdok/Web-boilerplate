import { randomUserMock } from "./data/randomUserMock.js";
import { additionalUsers } from "./data/additionalUsers.js";
import * as state from "./modules/state.js";
import * as teachers from "./modules/teachers.js";
import * as ui from "./modules/ui.js";
import * as filters from "./modules/filters.js";
import * as table from "./modules/table.js";
import * as dialog from "./modules/dialog.js";
import * as slider from "./modules/slider.js";

let teachersList, favoritesList;

function onFilterChange() {
  const filtered = filters.applyFilters(
    state.getTeachers(),
    state.getFavorites()
  );
  state.setFilteredTeachers(filtered);
  renderTeachers();
}

function onTeacherCardClick(teacher) {
  dialog.openTeacherInfoDialog(teacher, state.getFavorites());
}

function onToggleFavorite(teacherId) {
  state.toggleFavorite(teacherId);
  renderUI();
}

function onAddTeacher(formData) {
  const newTeacher = teachers.createTeacher(formData);
  state.addTeacher(newTeacher);
  renderUI();
  return newTeacher;
}

function renderUI() {
  renderTeachers();
  renderFavorites();
  table.updateTable(state.getTeachers());
}

function renderTeachers() {
  ui.renderTeacherList(
    teachersList,
    state.getFilteredTeachers(),
    state.getFavorites(),
    onTeacherCardClick
  );
}

function renderFavorites() {
  const container = favoritesList;
  if (!container) return;

  container.innerHTML = "";

  const favoriteTeachers = state
    .getTeachers()
    .filter((teacher) => state.getFavorites().has(teacher.id));

  if (favoriteTeachers.length === 0) {
    container.innerHTML =
      '<p style="text-align: center; padding: 20px;">No favorites yet</p>';
    slider.updateSliderArrows();
    return;
  }

  favoriteTeachers.forEach((teacher) => {
    container.appendChild(
      ui.createTeacherCard(teacher, state.getFavorites(), onTeacherCardClick)
    );
  });

  slider.updateSliderArrows();
}

function init() {
  const processedUsers = teachers.initializeTeachers(
    randomUserMock,
    additionalUsers
  );
  state.setTeachers(processedUsers);
  state.loadCustomTeachers();
  state.loadFavorites();

  teachersList = document.getElementById("teachers-list");
  favoritesList = document.getElementById("favorites-list");

  const addTeacherBtns = document.querySelectorAll("#add-teacher-btn-modal");
  const addTeacherDialog = document.getElementById("add-teacher-dialog");
  const closeAddTeacherDialogBtn = document.getElementById("close-dialog-btn");
  const teacherInfoDialog = document.getElementById("teacher-info-dialog");
  const closeInfoDialogBtn = document.getElementById("close-info-dialog-btn");
  const onlyFavoritesCheckbox = document.querySelectorAll(
    ".teachers__checkbox input"
  )[1];
  const onlyPhotoCheckbox = document.querySelectorAll(
    ".teachers__checkbox input"
  )[0];
  const ageFilter = document.querySelector(".teachers__filter--age");
  const regionFilter = document.querySelector(".teachers__filter--region");
  const sexFilter = document.querySelector(".teachers__filter--sex");
  const statisticsTable = document.querySelector(".statistics__table tbody");
  const statisticsPagination = document.querySelector(
    ".statistics__pagination"
  );
  const addTeacherForm = document.querySelector(".add-teacher-form");

  const searchInput = document.querySelector(".header__search input");
  filters.initFilters(
    ageFilter,
    regionFilter,
    sexFilter,
    onlyPhotoCheckbox,
    onlyFavoritesCheckbox,
    searchInput
  );
  table.initTable(statisticsTable, statisticsPagination);
  dialog.initDialogs(
    addTeacherBtns,
    addTeacherDialog,
    closeAddTeacherDialogBtn,
    teacherInfoDialog,
    closeInfoDialogBtn,
    addTeacherForm
  );

  dialog.setDialogHandlers({
    onAddTeacher,
    onToggleFavorite,
    onValidateTeacherForm: teachers.validateTeacher,
  });

  filters.populateFilterOptions(state.getTeachers());

  const filteredTeachers = filters.applyFilters(
    state.getTeachers(),
    state.getFavorites()
  );
  state.setFilteredTeachers(filteredTeachers);

  filters.attachFilterListeners(onFilterChange);
  dialog.attachDialogListeners();
  slider.setupSlider();
  table.setupTableSorting();

  renderUI();
}

export { init };
