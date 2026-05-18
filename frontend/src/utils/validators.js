export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const isRequired = (value) => typeof value === "string" && value.trim().length > 0;
export const isPhoneValid = (phone) => /^[0-9]{10}$/.test(phone);
export const isBloodGroupValid = (group) => BLOOD_GROUPS.includes(group);

export const buildFormErrors = (fields) => {
  const errors = {};

  Object.entries(fields).forEach(([key, field]) => {
    if (field.required && !isRequired(field.value)) {
      errors[key] = field.message || "This field is required";
    }
  });

  return errors;
};
