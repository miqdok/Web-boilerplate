import filterUsers from '../utils/filterUsers.js';

let filterElements = {};
let searchInputElement = null;

export function initFilters(
  ageFilter,
  regionFilter,
  sexFilter,
  onlyPhotoCheckbox,
  onlyFavoritesCheckbox,
  searchInput = null,
) {
  filterElements = {
    age: ageFilter,
    region: regionFilter,
    sex: sexFilter,
    onlyPhoto: onlyPhotoCheckbox,
    onlyFavorites: onlyFavoritesCheckbox,
  };
  searchInputElement = searchInput;
}

export function populateFilterOptions(teachers) {
  if (!filterElements.region || !filterElements.sex) return;

  const regions = [...new Set(teachers.map((t) => t.country).filter(Boolean))];
  filterElements.region.innerHTML = '<option value="">All Regions</option>';
  regions.forEach((region) => {
    const option = document.createElement('option');
    option.value = region;
    option.textContent = region;
    filterElements.region.appendChild(option);
  });

  const sexes = [...new Set(teachers.map((t) => t.gender).filter(Boolean))];
  filterElements.sex.innerHTML = '<option value="">All Sexes</option>';
  sexes.forEach((sex) => {
    const option = document.createElement('option');
    option.value = sex;
    option.textContent = sex;
    filterElements.sex.appendChild(option);
  });
}

export function applyFilters(teachers, favorites) {
  if (!Object.keys(filterElements).length) return teachers;

  const criteria = {};
  if (filterElements.region && filterElements.region.value) {
    criteria.country = filterElements.region.value;
  }
  if (filterElements.sex && filterElements.sex.value) {
    criteria.gender = filterElements.sex.value;
  }

  const filtered = filterUsers(teachers, criteria);

  return filtered.filter((teacher) => {
    if (filterElements.age && filterElements.age.value) {
      const age = parseInt(teacher.age, 10);
      switch (filterElements.age.value) {
        case '18-31':
          if (age < 18 || age > 31) return false;
          break;
        case '32-45':
          if (age < 32 || age > 45) return false;
          break;
        case '46+':
          if (age < 46) return false;
          break;
        default:
          break;
      }
    }

    if (
      filterElements.onlyPhoto
      && filterElements.onlyPhoto.checked
      && !teacher.picture_large
    ) return false;
    if (
      filterElements.onlyFavorites
      && filterElements.onlyFavorites.checked
      && !favorites.has(teacher.id)
    ) return false;

    if (searchInputElement && searchInputElement.value) {
      const searchTerm = searchInputElement.value.toLowerCase().trim();
      if (searchTerm) {
        const nameMatch = (teacher.full_name || teacher.name || '')
          .toLowerCase()
          .includes(searchTerm);
        const commentMatch = (teacher.note || teacher.notes || '')
          .toLowerCase()
          .includes(searchTerm);
        const ageMatch = teacher.age && teacher.age.toString().includes(searchTerm);

        if (!nameMatch && !commentMatch && !ageMatch) {
          return false;
        }
      }
    }

    return true;
  });
}

export function attachFilterListeners(callback) {
  Object.values(filterElements).forEach((element) => {
    if (element) element.addEventListener('change', callback);
  });

  if (searchInputElement) {
    searchInputElement.addEventListener('input', callback);
  }
}
