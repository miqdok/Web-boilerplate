import { createDetailedMap, hasValidCoordinates } from "./map.js";
import { getBirthdayCountdownText } from "../utils/dateUtils.js";

let dialogElements = {};
let callbacks = {};
let currentMap = null;

export function initDialogs(
  addTeacherBtns,
  addTeacherDialog,
  closeAddTeacherDialogBtn,
  teacherInfoDialog,
  closeInfoDialogBtn,
  addTeacherForm,
) {
  dialogElements = {
    addTeacherBtns,
    addTeacherDialog,
    closeAddTeacherDialogBtn,
    teacherInfoDialog,
    closeInfoDialogBtn,
    addTeacherForm,
  };
}

export function setDialogHandlers(handlers) {
  callbacks = handlers;
}

const clearValidationErrors = () => {
  if (!dialogElements.addTeacherForm) return;

  const existingErrors =
    dialogElements.addTeacherForm.querySelectorAll(".validation-error");
  existingErrors.forEach((error) => error.remove());

  const fields = dialogElements.addTeacherForm.querySelectorAll(
    "input, select, textarea",
  );
  fields.forEach((field) => {
    field.classList.remove("error");
  });
};

const displayValidationErrors = (errors) => {
  if (!dialogElements.addTeacherForm) return;

  const existingErrors =
    dialogElements.addTeacherForm.querySelectorAll(".validation-error");
  existingErrors.forEach((error) => error.remove());

  const fieldMapping = {
    full_name: "name",
    gender: "sex",
    note: "notes",
    state: "state",
    city: "city",
    email: "email",
    phone: "phone",
    age: "dob",
    b_date: "dob",
  };

  const processedFields = new Set();
  const fields = dialogElements.addTeacherForm.querySelectorAll(
    "input, select, textarea",
  );

  fields.forEach((field) => {
    if (processedFields.has(field.name)) return;

    field.classList.remove("error");
    let errorMessage = "";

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
      field.classList.add("error");

      if (field.type === "radio") {
        const radioGroup = field.closest(".add-teacher-form__radio-group");
        if (radioGroup && !radioGroup.querySelector(".validation-error")) {
          const errorElement = document.createElement("div");
          errorElement.className = "validation-error";
          errorElement.textContent = errorMessage;
          errorElement.style.color = "#e74c3c";
          errorElement.style.fontSize = "12px";
          errorElement.style.marginTop = "4px";
          radioGroup.appendChild(errorElement);
        }
      } else {
        const errorElement = document.createElement("div");
        errorElement.className = "validation-error";
        errorElement.textContent = errorMessage;
        errorElement.style.color = "#e74c3c";
        errorElement.style.fontSize = "12px";
        errorElement.style.marginTop = "4px";
        field.parentNode.appendChild(errorElement);
      }

      processedFields.add(field.name);
    }
  });
};

const validateSingleField = (field) => {
  if (!dialogElements.addTeacherForm || !callbacks.onValidateTeacherForm)
    return;

  const formData = new FormData(dialogElements.addTeacherForm);
  const errors = callbacks.onValidateTeacherForm(formData);

  if (field.type === "radio") {
    const radioGroup = dialogElements.addTeacherForm.querySelectorAll(
      `input[name="${field.name}"]`,
    );
    const isSelected = Array.from(radioGroup).some((radio) => radio.checked);

    if (!isSelected && errors[field.name]) {
      displayValidationErrors(errors);
    } else {
      radioGroup.forEach((radio) => radio.classList.remove("error"));
      const radioGroupContainer = radioGroup[0].closest(
        ".add-teacher-form__radio-group",
      );
      const groupError =
        radioGroupContainer &&
        radioGroupContainer.querySelector(".validation-error");
      if (groupError) groupError.remove();
    }
  } else if (errors[field.name]) {
    displayValidationErrors(errors);
  } else {
    field.classList.remove("error");
    const fieldError = field.parentNode.querySelector(".validation-error");
    if (fieldError) fieldError.remove();
  }
};

const setupFormValidation = () => {
  if (!dialogElements.addTeacherForm) return;

  const formInputs = dialogElements.addTeacherForm.querySelectorAll(
    "input, select, textarea",
  );
  formInputs.forEach((input) => {
    input.addEventListener("blur", () => validateSingleField(input));

    if (input.type === "radio" || input.tagName === "SELECT") {
      input.addEventListener("change", () => validateSingleField(input));
    }

    if (
      input.type === "text" ||
      input.type === "email" ||
      input.type === "tel" ||
      input.tagName === "TEXTAREA"
    ) {
      input.addEventListener("input", () => {
        clearTimeout(input.validationTimeout);
        // eslint-disable-next-line no-param-reassign
        input.validationTimeout = setTimeout(
          () => validateSingleField(input),
          300,
        );
      });
    }
  });
};

const setupAddTeacherForm = () => {
  if (!dialogElements.addTeacherForm) return;

  const submitButton = dialogElements.addTeacherForm.querySelector(
    'button[type="submit"]',
  );
  if (submitButton) {
    submitButton.addEventListener("click", async (e) => {
      e.preventDefault();
      const formData = new FormData(dialogElements.addTeacherForm);
      const errors = callbacks.onValidateTeacherForm
        ? callbacks.onValidateTeacherForm(formData)
        : {};

      if (Object.keys(errors).length > 0) {
        displayValidationErrors(errors);
        return;
      }

      clearValidationErrors();

      try {
        const teacherData = callbacks.onAddTeacher(formData);

        const response = await fetch("http://localhost:3000/teachers", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(teacherData),
        });

        if (!response.ok) {
          throw new Error("Failed to save teacher data");
        }

        if (dialogElements.addTeacherDialog)
          dialogElements.addTeacherDialog.close();
        dialogElements.addTeacherForm.reset();
      } catch (error) {
        console.error("Error adding teacher:", error);
        alert("Error adding teacher. Please check your input and try again.");
      }
    });
  }

  setupFormValidation();
};

export function openTeacherInfoDialog(teacher, favorites) {
  if (!dialogElements.teacherInfoDialog) return;

  const dialog = dialogElements.teacherInfoDialog;
  const isFavorite = favorites.has(teacher.id);

  const photoImg = dialog.querySelector(".teacher-info-form__photo img");
  const existingInitials = dialog.querySelector(
    ".teacher-info-form__photo-initials",
  );

  if (teacher.picture_large) {
    photoImg.src = teacher.picture_large;
    photoImg.style.display = "block";
    photoImg.alt = `The photo of ${teacher.name} ${teacher.surname}`;
    if (existingInitials) existingInitials.remove();
  } else {
    photoImg.style.display = "none";
    if (existingInitials) existingInitials.remove();
    const initialsDiv = document.createElement("div");
    initialsDiv.className = "teacher-info-form__photo-initials";
    initialsDiv.textContent = `${teacher.name[0]}${teacher.surname[0]}`;
    photoImg.parentElement.appendChild(initialsDiv);
  }

  dialog.querySelector(".teacher-info-form__name span").textContent =
    `${teacher.name} ${teacher.surname}`;
  dialog.querySelector(".teacher-info-form__subject").textContent =
    teacher.subject;
  dialog.querySelector(".teacher-info-form__location").textContent = `${
    teacher.city || "Unknown"
  }, ${teacher.country || "Unknown"}`;
  dialog.querySelector(".teacher-info-form__age-sex").textContent =
    `${teacher.age || "Unknown"}, ${teacher.gender || "Unknown"}`;

  const birthdayCountdownEl = dialog.querySelector(
    ".teacher-info-form__birthday-countdown .birthday-days",
  );
  if (birthdayCountdownEl) {
    const countdownText = getBirthdayCountdownText(teacher.b_date);
    birthdayCountdownEl.textContent = countdownText;
  }

  const emailLink = dialog.querySelector(".teacher-info-form__email a");
  if (emailLink && teacher.email) {
    emailLink.href = `mailto:${teacher.email}`;
    emailLink.textContent = teacher.email;
  }

  const phoneLink = dialog.querySelector(".teacher-info-form__phone a");
  if (phoneLink && teacher.phone) {
    phoneLink.href = `tel:${teacher.phone}`;
    phoneLink.textContent = teacher.phone;
  }

  const notesEl = dialog.querySelector(".teacher-info-form__notes p");
  if (notesEl) notesEl.textContent = teacher.note || "";

  if (currentMap && currentMap.map) {
    currentMap.map.remove();
    currentMap = null;
  }

  const existingMapContainer = dialog.querySelector(".teacher-map-detailed");
  if (existingMapContainer) {
    existingMapContainer.remove();
  }

  if (hasValidCoordinates(teacher)) {
    const mapResult = createDetailedMap(teacher, `detailed-${teacher.id}`);
    if (mapResult) {
      dialog
        .querySelector(".teacher-info-form__notes")
        .appendChild(mapResult.mapContainer);
      currentMap = mapResult;
    }
  }

  const toggleMapLink = dialog.querySelector(".teacher-info-form__toggle-map");
  if (toggleMapLink) {
    toggleMapLink.style.display = hasValidCoordinates(teacher)
      ? "block"
      : "none";
    toggleMapLink.onclick = (e) => {
      e.preventDefault();
      const mapContainer = dialog.querySelector(".teacher-map-detailed");
      if (mapContainer) {
        const isVisible = mapContainer.style.display !== "none";
        mapContainer.style.display = isVisible ? "none" : "block";
        toggleMapLink.textContent = isVisible ? "show map" : "hide map";
      }
    };
  }

  const star = dialog.querySelector(".teacher-info-form__star");
  if (star) {
    star.classList.toggle("teacher-info-form__star--filled", isFavorite);
    star.style.cursor = "pointer";
    star.onclick = () => {
      if (callbacks.onToggleFavorite) {
        callbacks.onToggleFavorite(teacher.id);
        star.classList.toggle(
          "teacher-info-form__star--filled",
          favorites.has(teacher.id),
        );
      }
    };
  }

  dialog.showModal();
}

export function attachDialogListeners() {
  if (dialogElements.addTeacherBtns && dialogElements.addTeacherDialog) {
    dialogElements.addTeacherBtns.forEach((btn) => {
      btn.addEventListener("click", () =>
        dialogElements.addTeacherDialog.showModal(),
      );
    });
  }

  if (
    dialogElements.closeAddTeacherDialogBtn &&
    dialogElements.addTeacherDialog
  ) {
    dialogElements.closeAddTeacherDialogBtn.addEventListener("click", () =>
      dialogElements.addTeacherDialog.close(),
    );
    dialogElements.addTeacherDialog.addEventListener("click", (e) => {
      if (e.target === dialogElements.addTeacherDialog)
        dialogElements.addTeacherDialog.close();
    });
  }

  if (dialogElements.closeInfoDialogBtn && dialogElements.teacherInfoDialog) {
    dialogElements.closeInfoDialogBtn.addEventListener("click", () =>
      dialogElements.teacherInfoDialog.close(),
    );
    dialogElements.teacherInfoDialog.addEventListener("click", (e) => {
      if (e.target === dialogElements.teacherInfoDialog)
        dialogElements.teacherInfoDialog.close();
    });
  }

  if (dialogElements.addTeacherForm) {
    setupAddTeacherForm();
  }
}
