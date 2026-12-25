import { ApiError } from '../utils/api-error.js'
import { parseUuid } from './common.validator.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMPLOYEE_FIELDS = {
  employeeCode: { label: 'Employee code', maxLength: 32 },
  firstName: { label: 'First name', maxLength: 100 },
  lastName: { label: 'Last name', maxLength: 100 },
  email: { label: 'Email', maxLength: 255 },
}
const PROFILE_FIELDS = {
  phone: { label: 'Phone', maxLength: 20 },
  address: { label: 'Address', maxLength: 2000 },
  bloodGroup: { label: 'Blood group', maxLength: 3 },
  emergencyContactName: { label: 'Emergency contact name', maxLength: 100 },
  emergencyContactRelation: { label: 'Emergency contact relationship', maxLength: 50 },
  emergencyContactPhone: { label: 'Emergency contact phone', maxLength: 20 },
}
const BLOOD_GROUPS = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const SALARY_PATTERN = /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/
const EMPLOYEE_STATUS_MAX_LENGTH = 20

export function parseEmployeeInput(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object', 'VALIDATION_ERROR')
  }

  const employee = {}
  for (const [field, { label, maxLength }] of Object.entries(EMPLOYEE_FIELDS)) {
    const value = body[field]
    if (typeof value !== 'string' || !value.trim()) {
      throw new ApiError(400, `${label} is required`, 'VALIDATION_ERROR')
    }

    const normalizedValue = value.trim()
    if (normalizedValue.length > maxLength) {
      throw new ApiError(400, `${label} must be no longer than ${maxLength} characters`, 'VALIDATION_ERROR')
    }

    employee[field] = field === 'email' ? normalizedValue.toLowerCase() : normalizedValue
  }

  if (!EMAIL_PATTERN.test(employee.email)) {
    throw new ApiError(400, 'Email must be a valid email address', 'VALIDATION_ERROR')
  }

  if (body.departmentId === undefined || body.departmentId === null || body.departmentId === '') {
    employee.departmentId = null
  } else {
    employee.departmentId = parseUuid(body.departmentId, 'departmentId')
  }

  const designation = parseNullableText(body, 'designation', 'Designation', 100)
  if (designation !== undefined) employee.designation = designation

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !body.status.trim()) {
      throw new ApiError(400, 'Employment status must be a non-empty string', 'VALIDATION_ERROR')
    }

    const status = body.status.trim()
    if (status.length > EMPLOYEE_STATUS_MAX_LENGTH) {
      throw new ApiError(400, `Employment status must be no longer than ${EMPLOYEE_STATUS_MAX_LENGTH} characters`, 'VALIDATION_ERROR')
    }

    employee.status = status
  }

  if (body.joiningDate !== undefined) {
    employee.joiningDate = parseNullableDate(body.joiningDate, 'Joining date')
  }

  if (body.salary !== undefined) {
    employee.salary = parseSalary(body.salary)
  }

  return employee
}

export function parseEmployeeProfileInput(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object', 'VALIDATION_ERROR')
  }

  if (typeof body.email !== 'string' || !body.email.trim()) {
    throw new ApiError(400, 'Email is required', 'VALIDATION_ERROR')
  }

  const email = body.email.trim().toLowerCase()
  if (email.length > 255 || !EMAIL_PATTERN.test(email)) {
    throw new ApiError(400, 'Email must be a valid email address of no more than 255 characters', 'VALIDATION_ERROR')
  }

  const profile = { email }
  for (const [field, { label, maxLength }] of Object.entries(PROFILE_FIELDS)) {
    profile[field] = parseNullableText(body, field, label, maxLength) ?? null
  }

  if (profile.bloodGroup !== null && !BLOOD_GROUPS.has(profile.bloodGroup.toUpperCase())) {
    throw new ApiError(400, 'Blood group must be a valid ABO/Rh blood group', 'VALIDATION_ERROR')
  }
  if (profile.bloodGroup !== null) profile.bloodGroup = profile.bloodGroup.toUpperCase()
  profile.dateOfBirth = parseNullableDate(body.dateOfBirth, 'Date of birth')

  return profile
}

export function validateEmployeeInput(request, _response, next) {
  try {
    request.body = parseEmployeeInput(request.body)
  } catch (error) {
    return next(error)
  }

  return next()
}

export function validateEmployeeCodeParam(request, _response, next) {
  const employeeCode = request.params.employeeCode
  if (typeof employeeCode !== 'string' || !employeeCode.trim() || employeeCode.trim().length > 32) {
    return next(new ApiError(400, 'Employee code must contain 1 to 32 characters', 'VALIDATION_ERROR'))
  }

  request.params.employeeCode = employeeCode.trim()
  return next()
}

export function validateEmployeeProfileInput(request, _response, next) {
  try {
    request.body = parseEmployeeProfileInput(request.body)
  } catch (error) {
    return next(error)
  }

  return next()
}

function parseNullableText(body, field, label, maxLength) {
  const value = body[field]
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== 'string') {
    throw new ApiError(400, `${label} must be a string`, 'VALIDATION_ERROR')
  }

  const normalizedValue = value.trim()
  if (!normalizedValue) return null
  if (normalizedValue.length > maxLength) {
    throw new ApiError(400, `${label} must be no longer than ${maxLength} characters`, 'VALIDATION_ERROR')
  }

  return normalizedValue
}

function parseNullableDate(value, label) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    throw new ApiError(400, `${label} must be a valid date in YYYY-MM-DD format`, 'VALIDATION_ERROR')
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== value) {
    throw new ApiError(400, `${label} must be a valid date in YYYY-MM-DD format`, 'VALIDATION_ERROR')
  }

  return parsedDate
}

function parseSalary(value) {
  if (value === null) return null
  if (typeof value !== 'string' && typeof value !== 'number') {
    throw new ApiError(400, 'Salary must be a non-negative amount with up to two decimal places', 'VALIDATION_ERROR')
  }

  const normalizedValue = String(value).trim()
  if (!normalizedValue) return null
  if (!SALARY_PATTERN.test(normalizedValue)) {
    throw new ApiError(400, 'Salary must be a non-negative amount with up to two decimal places', 'VALIDATION_ERROR')
  }

  return normalizedValue
}
