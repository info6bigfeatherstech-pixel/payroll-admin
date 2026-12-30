const normalize = value => value.trim().replace(/\s+/g, " ");

export function companyFields(values, original) {
  const name = normalize(values.name);
  const timezone = values.timezone.trim();
  const errors = {};
  if (name.length < 2 || name.length > 120) errors.name = "Enter a company name of 2–120 characters.";
  if (original && !timezone) errors.timezone = "Enter a valid IANA timezone.";
  if (timezone) {
    try {
      new Intl.DateTimeFormat("en", { timeZone: timezone });
      if (/^[+-]/.test(timezone) || timezone.length > 64) errors.timezone = "Enter an IANA timezone.";
    } catch {
      errors.timezone = "Enter a valid IANA timezone, such as Asia/Kolkata.";
    }
  }
  const payload = {};
  if (name !== original?.name) payload.name = name;
  if (timezone !== (original?.timezone ?? "")) payload.timezone = timezone;
  return { errors, payload };
}

export function companyInput(values) {
  const { errors, payload } = companyFields(values);
  const code = values.code.trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,49}$/.test(code)) errors.code = "Use 2–50 letters, digits or underscores, starting with a letter.";
  const admin = {
    firstName: normalize(values.firstName),
    lastName: normalize(values.lastName),
    email: values.email.trim().toLowerCase(),
    password: values.password,
  };
  for (const key of ["firstName", "lastName"]) {
    if (!admin[key] || admin[key].length > 80) errors[key] = "Enter 1–80 characters.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(admin.email)) errors.email = "Enter a valid email address.";
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/.test(admin.password)) {
    errors.password = "Use 8–72 characters with uppercase, lowercase and a number.";
  }
  if (!values.confirm || values.confirm !== admin.password) errors.confirm = "Confirm the temporary password exactly.";
  return { errors, payload: { ...payload, code, admin } };
}

function fieldErrors(details) {
  const errors = {};
  for (const [path, messages] of Object.entries(details?.fieldErrors ?? {})) {
    const key = path.replace(/^admin\./, "");
    if (["name", "code", "timezone", "isActive", "email", "firstName", "lastName", "password"].includes(key)) {
      errors[key] = messages.join(" ");
    }
  }
  if (details?.formErrors?.length) errors.form = details.formErrors.join(" ");
  return errors;
}

export function updateErrors({ status, message, details }) {
  const errors = fieldErrors(details);
  if (errors.isActive) return { form: errors.isActive };
  if (errors.name || errors.timezone || errors.form) return errors;
  if (status === 404) return { form: "Company not found." };
  if (status === 401) return { form: "Your session expired. Please sign in again." };
  if (status === 403) return { form: "You do not have permission to edit companies." };
  if (status === "FETCH_ERROR") return { form: "Could not confirm the update. Check your connection and retry." };
  if (status >= 500) return { form: "Server error. Please try saving again." };
  return { form: message || "Unable to update company." };
}

export function creationErrors({ status, message, details }) {
  const errors = fieldErrors(details);
  if (Object.keys(errors).length) return errors;
  if (status === 409) {
    if (details?.target?.includes("email") || /\bemail\b/i.test(message)) return { email: "This admin email is already in use." };
    if (details?.target?.includes("code") || /^Company code /i.test(message)) return { code: "This company code is already in use." };
  }
  if (status === 401) return { form: "Your session expired. Please sign in again." };
  if (status === 403) return { form: "You do not have permission to create companies." };
  if (status === "FETCH_ERROR") return { form: "Could not confirm creation. Check your connection and the directory before retrying." };
  if (status >= 500) return { form: "Server error. Check the directory before retrying." };
  return { form: message || "Unable to create company." };
}
