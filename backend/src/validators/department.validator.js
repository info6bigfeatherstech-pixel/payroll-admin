import { ApiError } from '../utils/api-error.js'

export function parseDepartmentInput(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object', 'VALIDATION_ERROR')
  }

  if (typeof body.name !== 'string' || !body.name.trim()) {
    throw new ApiError(400, 'Department name is required', 'VALIDATION_ERROR')
  }

  const name = body.name.trim()
  if (name.length > 100) {
    throw new ApiError(400, 'Department name must be no longer than 100 characters', 'VALIDATION_ERROR')
  }

  return { name }
}

export function validateDepartmentInput(request, _response, next) {
  try {
    request.body = parseDepartmentInput(request.body)
  } catch (error) {
    return next(error)
  }

  return next()
}
