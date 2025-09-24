import { formatUsers } from "../utils/formatUsers.js";
import { validateUsers } from "../utils/validateUsers.js";

export function initializeTeachers(randomUserMock, additionalUsers) {
  return formatUsers(randomUserMock, additionalUsers).map((teacher) => ({
    ...teacher,
    name: teacher.full_name ? teacher.full_name.split(" ")[0] : "Unknown",
    surname: teacher.full_name
      ? teacher.full_name.split(" ").slice(1).join(" ")
      : "Unknown",
  }));
}

export function createTeacher(formData) {
  const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }
    return age;
  };

  const fullName = (formData.get("name") || "").trim();
  const sex = formData.get("sex");
  const nameParts = fullName.split(" ");

  return {
    id: `teacher_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    gender: sex,
    title: sex === "Male" ? "Mr" : sex === "Female" ? "Ms" : "Mr",
    full_name: fullName,
    name: nameParts[0] || "Unknown",
    surname: nameParts.slice(1).join(" ") || "Unknown",
    city: (formData.get("city") || "").trim(),
    state: (formData.get("state") || "").trim(),
    country: formData.get("country"),
    coordinates: { latitude: "0", longitude: "0" },
    timezone: { offset: "+0:00", description: "Unknown" },
    email: (formData.get("email") || "").trim(),
    b_date: new Date(formData.get("dob")).toISOString(),
    age: calculateAge(formData.get("dob")),
    phone: (formData.get("phone") || "").trim(),
    picture_large: null,
    picture_thumbnail: null,
    favorite: false,
    course: formData.get("speciality"),
    bg_color: formData.get("bgColor"),
    note: (formData.get("notes") || "").trim(),
  };
}

export function validateTeacher(formData) {
  const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    try {
      const today = new Date();
      const birth = new Date(birthDate);
      if (isNaN(birth.getTime())) return 0;
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birth.getDate())
      ) {
        age--;
      }
      return age;
    } catch {
      return 0;
    }
  };

  const age = calculateAge(formData.get("dob"));

  const teacherData = {
    full_name: (formData.get("name") || "").trim(),
    gender: formData.get("sex") || "",
    title:
      formData.get("sex") === "Male"
        ? "Mr"
        : formData.get("sex") === "Female"
        ? "Ms"
        : "Mr",
    course: formData.get("speciality") || "",
    note: (formData.get("notes") || "").trim(),
    state: (formData.get("state") || "").trim(),
    city: (formData.get("city") || "").trim(),
    country: formData.get("country") || "",
    age: age,
    email: (formData.get("email") || "").trim(),
    bg_color: formData.get("bgColor") || "#AABBCC",
    favorite: false,
    phone: (formData.get("phone") || "").trim(),
  };

  const errors = validateUsers(teacherData, { returnErrors: true });

  if (!formData.get("dob")) {
    errors.dob = "Date of birth is required.";
  } else if (age === 0) {
    errors.dob = "Please enter a valid date of birth.";
  } else if (age < 16 || age > 100) {
    errors.dob = "Age must be between 16 and 100 years.";
  }

  return errors;
}
