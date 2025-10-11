import * as charts from './modules/charts.js';
import * as dialog from './modules/dialog.js';
import * as filters from './modules/filters.js';
import * as reports from './modules/reports.js';
import * as slider from './modules/slider.js';
import * as state from './modules/state.js';
import * as table from './modules/table.js';
import * as teachers from './modules/teachers.js';
import * as ui from './modules/ui.js';
import './scss/style.scss';

let teachersList;
let favoritesList;
let pageNumber = 1;

function onTeacherCardClick(teacher) {
  dialog.openTeacherInfoDialog(teacher, state.getFavorites());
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

  container.innerHTML = '';

  const favoriteTeachers = state
    .getTeachers()
    .filter((teacher) => state.getFavorites().has(teacher.id));

  if (favoriteTeachers.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: 20px;">No favorites yet</p>';
    slider.updateSliderArrows();
    return;
  }

  favoriteTeachers.forEach((teacher) => {
    container.appendChild(ui.createTeacherCard(teacher, state.getFavorites(), onTeacherCardClick));
  });

  slider.updateSliderArrows();
}

function renderUI() {
  renderTeachers();
  renderFavorites();
  table.updateTable(state.getTeachers());

  const currentTeachers = state.getFilteredTeachers();
  charts.updateChart(currentTeachers);
  reports.updateReports(currentTeachers);
}

function onFilterChange() {
  const filtered = filters.applyFilters(state.getTeachers(), state.getFavorites());
  state.setFilteredTeachers(filtered);
  renderTeachers();

  charts.updateChart(filtered);
  reports.updateReports(filtered);
}

async function fetchLocalTeachers() {
  try {
    const response = await fetch('http://localhost:3000/teachers');
    if (!response.ok) {
      throw new Error('Failed to fetch local teachers');
    }
    return response.json();
  } catch (error) {
    return [];
  }
}

async function fetchUsers(count = 50) {
  try {
    const response = await fetch(`https://randomuser.me/api?results=${count}&page=${pageNumber}`);
    if (!response.ok) {
      throw new Error('Network response was not ok:(');
    }
    const data = await response.json();
    pageNumber += 1;
    return data.results;
  } catch (error) {
    // console.error('Error fetching users:', error);
    return [];
  }
}

async function loadMoreUsers() {
  const newUsers = await fetchUsers(10);
  if (newUsers.length > 0) {
    const processedNewUsers = teachers.initializeTeachers(newUsers, []);
    const currentTeachers = state.getTeachers();
    state.setTeachers([...currentTeachers, ...processedNewUsers]);

    filters.populateFilterOptions(state.getTeachers());
    const filteredTeachers = filters.applyFilters(state.getTeachers(), state.getFavorites());
    state.setFilteredTeachers(filteredTeachers);
    renderUI();
  }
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

function setupTabSwitching() {
  const tabButtons = document.querySelectorAll('.statistics__tab');
  const panes = document.querySelectorAll('.statistics__pane');

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const targetTab = button.dataset.tab;

      tabButtons.forEach((btn) => btn.classList.remove('statistics__tab--active'));
      button.classList.add('statistics__tab--active');

      panes.forEach((pane) => pane.classList.remove('statistics__pane--active'));
      document.getElementById(`${targetTab}-pane`).classList.add('statistics__pane--active');

      if (targetTab === 'reports') {
        reports.initReportsForTab();
      }
    });
  });
}

async function init() {
  console.log('init');
  const [localTeachers, externalUsers] = await Promise.all([fetchLocalTeachers(), fetchUsers()]);

  const processedExternalUsers = teachers.initializeTeachers(externalUsers, []);

  const allTeachers = [...localTeachers, ...processedExternalUsers];

  state.setTeachers(allTeachers);
  // state.loadCustomTeachers();
  state.loadFavorites();

  teachersList = document.getElementById('teachers-list');

  const nextButtonContainer = document.createElement('div');
  nextButtonContainer.style.textAlign = 'right';
  nextButtonContainer.style.marginTop = '30px';

  const nextButton = document.createElement('button');
  nextButton.textContent = 'Load More Teachers';
  nextButton.className = 'button button--lg';
  nextButton.onclick = loadMoreUsers;

  nextButtonContainer.appendChild(nextButton);
  teachersList.parentNode.insertBefore(nextButtonContainer, teachersList.nextSibling);

  favoritesList = document.getElementById('favorites-list');

  const addTeacherBtns = document.querySelectorAll('#add-teacher-btn-modal');
  const addTeacherDialog = document.getElementById('add-teacher-dialog');
  const closeAddTeacherDialogBtn = document.getElementById('close-dialog-btn');
  const teacherInfoDialog = document.getElementById('teacher-info-dialog');
  const closeInfoDialogBtn = document.getElementById('close-info-dialog-btn');
  const onlyFavoritesCheckbox = document.querySelectorAll('.teachers__checkbox input')[1];
  const onlyPhotoCheckbox = document.querySelectorAll('.teachers__checkbox input')[0];
  const ageFilter = document.querySelector('.teachers__filter--age');
  const regionFilter = document.querySelector('.teachers__filter--region');
  const sexFilter = document.querySelector('.teachers__filter--sex');
  const statisticsTable = document.querySelector('.statistics__table tbody');
  const statisticsPagination = document.querySelector('.statistics__pagination');
  const addTeacherForm = document.querySelector('.add-teacher-form');

  const searchInput = document.querySelector('.header__search input');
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

  const filteredTeachers = filters.applyFilters(state.getTeachers(), state.getFavorites());
  state.setFilteredTeachers(filteredTeachers);

  filters.attachFilterListeners(onFilterChange);
  dialog.attachDialogListeners();
  slider.setupSlider();
  table.setupTableSorting();

  charts.initCharts();

  setupTabSwitching();
  reports.setupReportTabs();

  renderUI();
}

document.addEventListener('DOMContentLoaded', init);
