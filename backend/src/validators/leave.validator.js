
import { ApiError } from '../utils/api-error.js'
import { parseUuid } from './common.validator.js'

const LEAVE_TYPES = new Set([
  'Casual Leave',
  'Sick Leave',
  'Earned Leave',
  'Unpaid Leave',
])

const LEAVE_STATUSES = new Set([
  'Pending',
  'Approved',
  'Rejected',
  'Cancelled',
])

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const LEAVE_FIELDS = {
  reason: { label: 'Leave reason', maxLength: 2000 },
}

export function parseLeaveInput(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object', 'VALIDATION_ERROR')
  }

  const leave = {}

  leave.employeeId = parseUuid(body.employeeId, 'employeeId')

  if (typeof body.leaveType !== 'string' || !body.leaveType.trim()) {
    throw new ApiError(400, 'Leave type is required', 'VALIDATION_ERROR')
  }

  const leaveType = body.leaveType.trim()

  if (!LEAVE_TYPES.has(leaveType)) {
    throw new ApiError(400, 'Leave type must be a valid leave type', 'VALIDATION_ERROR')
  }

  leave.leaveType = leaveType

  leave.fromDate = parseRequiredDate(body.fromDate, 'From date')
  leave.toDate = parseRequiredDate(body.toDate, 'To date')

  if (leave.fromDate > leave.toDate) {
    throw new ApiError(400, 'To date must be on or after from date', 'VALIDATION_ERROR')
  }

  for (const [field, { label, maxLength }] of Object.entries(LEAVE_FIELDS)) {
    const value = body[field]

    if (typeof value !== 'string' || !value.trim()) {
      throw new ApiError(400, `${label} is required`, 'VALIDATION_ERROR')
    }

    const normalizedValue = value.trim()

    if (normalizedValue.length > maxLength) {
      throw new ApiError(
        400,
        `${label} must be no longer than ${maxLength} characters`,
        'VALIDATION_ERROR',
      )
    }

    leave[field] = normalizedValue
  }

  return leave
}

export function parseLeaveStatusInput(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object', 'VALIDATION_ERROR')
  }

  if (typeof body.status !== 'string' || !body.status.trim()) {
    throw new ApiError(400, 'Leave status is required', 'VALIDATION_ERROR')
  }

  const status = body.status.trim()

  if (!LEAVE_STATUSES.has(status)) {
    throw new ApiError(400, 'Leave status must be a valid status', 'VALIDATION_ERROR')
  }

  if (status === 'Pending') {
    throw new ApiError(400, 'Leave cannot be changed back to Pending', 'VALIDATION_ERROR')
  }

  const remark = body.adminRemark

  if (remark !== undefined && remark !== null && typeof remark !== 'string') {
    throw new ApiError(400, 'Admin remark must be a string', 'VALIDATION_ERROR')
  }

  const adminRemark = typeof remark === 'string' ? remark.trim() : null

  if (status === 'Rejected' && !adminRemark) {
    throw new ApiError(400, 'Admin remark is required when rejecting leave', 'VALIDATION_ERROR')
  }

  if (adminRemark && adminRemark.length > 2000) {
    throw new ApiError(400, 'Admin remark must be no longer than 2000 characters', 'VALIDATION_ERROR')
  }

  return {
    status,
    adminRemark,
  }
}

export function validateLeaveInput(request, _response, next) {
  try {
    request.body = parseLeaveInput(request.body)
  } catch (error) {
    return next(error)
  }

  return next()
}

export function validateLeaveStatusInput(request, _response, next) {
  try {
    request.body = parseLeaveStatusInput(request.body)
  } catch (error) {
    return next(error)
  }

  return next()
}

function parseRequiredDate(value, label) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    throw new ApiError(
      400,
      `${label} must be a valid date in YYYY-MM-DD format`,
      'VALIDATION_ERROR',
    )
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`)

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== value
  ) {
    throw new ApiError(
      400,
      `${label} must be a valid date in YYYY-MM-DD format`,
      'VALIDATION_ERROR',
    )
  }

  return parsedDate
}
