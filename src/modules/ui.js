
export function createTeacherCard(teacher, favorites, onCardClick) {
  const card = document.createElement('div');
  card.className = 'card-teacher';
  card.dataset.teacherId = teacher.id;

  const isFavorite = favorites.has(teacher.id);

  const photoDiv = document.createElement('div');
  photoDiv.className = `card-teacher__photo ${
    isFavorite ? 'card-teacher__photo--star' : ''
  }`;

  if (teacher.picture_large) {
    const photoWrapper = document.createElement('div');
    photoWrapper.className = 'card-teacher__photo-image-wrapper';

    const img = document.createElement('img');
    img.className = 'card-teacher__photo-image';
    img.src = teacher.picture_large;
    img.alt = `The photo of ${teacher.name} ${teacher.surname}`;

    photoWrapper.appendChild(img);
    photoDiv.appendChild(photoWrapper);
  } else {
    photoDiv.className += ' card-teacher__photo--initials';
    photoDiv.textContent = `${teacher.name[0]}${teacher.surname[0]}`;
  }

  const infoDiv = document.createElement('div');
  infoDiv.className = 'card-teacher__info';

  const nameDiv = document.createElement('div');
  nameDiv.className = 'card-teacher__name';
  nameDiv.innerHTML = `<span>${teacher.name}</span><br><span>${teacher.surname}</span>`;

  const subjectDiv = document.createElement('div');
  subjectDiv.className = 'card-teacher__subject';
  subjectDiv.textContent = teacher.course || 'Not specified';

  const countryDiv = document.createElement('div');
  countryDiv.className = 'card-teacher__country';
  countryDiv.textContent = teacher.country || 'Unknown';

  infoDiv.appendChild(nameDiv);
  infoDiv.appendChild(subjectDiv);
  infoDiv.appendChild(countryDiv);

  card.appendChild(photoDiv);
  card.appendChild(infoDiv);

  if (onCardClick) {
    card.addEventListener('click', () => onCardClick(teacher));
  }

  return card;
}

export function renderTeacherList(container, teachers, favorites, onCardClick) {
  if (!container) return;

  // eslint-disable-next-line no-param-reassign
  container.innerHTML = '';

  if (teachers.length === 0) {
    // eslint-disable-next-line no-param-reassign
    container.innerHTML = '<p style="text-align: center; padding: 20px; color: #666;">No teachers found</p>';
    return;
  }

  teachers.forEach((teacher) => {
    container.appendChild(createTeacherCard(teacher, favorites, onCardClick));
  });
}

export function renderValidationErrors(errors, form) {
  const existingErrors = form.querySelectorAll('.validation-error');
  existingErrors.forEach((error) => error.remove());

  const fieldMapping = {
    full_name: 'name',
    gender: 'sex',
    note: 'notes',
    state: 'state',
    city: 'city',
    email: 'email',
    phone: 'phone',
    age: 'dob',
    b_date: 'dob',
  };

  const processedFields = new Set();
  const fields = form.querySelectorAll('input, select, textarea');

  fields.forEach((field) => {
    if (processedFields.has(field.name)) return;

    field.classList.remove('error');
    let errorMessage = '';

    if (errors[field.name]) {
      errorMessage = errors[field.name];
    } else {
      let found = false;
      Object.entries(fieldMapping).forEach(([validationField, formField]) => {
        if (!found && formField === field.name && errors[validationField]) {
          errorMessage = errors[validationField];
          found = true;
        }
      });
    }

    if (errorMessage) {
      field.classList.add('error');

      if (field.type === 'radio') {
        const radioGroup = field.closest('.add-teacher-form__radio-group');
        if (radioGroup && !radioGroup.querySelector('.validation-error')) {
          const errorElement = document.createElement('div');
          errorElement.className = 'validation-error';
          errorElement.textContent = errorMessage;
          errorElement.style.color = '#e74c3c';
          errorElement.style.fontSize = '12px';
          errorElement.style.marginTop = '4px';
          radioGroup.appendChild(errorElement);
        }
      } else {
        const errorElement = document.createElement('div');
        errorElement.className = 'validation-error';
        errorElement.textContent = errorMessage;
        errorElement.style.color = '#e74c3c';
        errorElement.style.fontSize = '12px';
        errorElement.style.marginTop = '4px';
        field.parentNode.appendChild(errorElement);
      }

      processedFields.add(field.name);
    }
  });
}
