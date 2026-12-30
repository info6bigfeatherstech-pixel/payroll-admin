export function loginCredentials(fields, companyLogin) {
  const credentials = { email: fields.email.value.trim(), password: fields.password.value };
  if (!companyLogin) return credentials;

  const companyCode = fields.companyCode.value.trim().toUpperCase();
  if (!companyCode) throw new Error("Enter your company code.");
  if (!/^[A-Z][A-Z0-9_]{1,49}$/.test(companyCode)) {
    throw new Error("Company code must start with a letter and contain 2–50 letters, numbers or underscores.");
  }
  return { ...credentials, companyCode };
}
