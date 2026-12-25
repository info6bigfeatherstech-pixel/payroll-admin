import { ApiError } from '../utils/api-error.js'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100

export function parseUuid(value, label = 'id') {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    throw new ApiError(400, `${label} must be a valid UUID`, 'VALIDATION_ERROR')
  }

  return value.toLowerCase()
}

export function parsePagination(query) {
  const page = parsePositiveInteger(query.page, DEFAULT_PAGE, 'page')
  const pageSize = parsePositiveInteger(query.pageSize, DEFAULT_PAGE_SIZE, 'pageSize')

  if (pageSize > MAX_PAGE_SIZE) {
    throw new ApiError(400, `pageSize must be no greater than ${MAX_PAGE_SIZE}`, 'VALIDATION_ERROR')
  }

  if (page - 1 > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
    throw new ApiError(400, 'page is too large for the selected pageSize', 'VALIDATION_ERROR')
  }

  return { page, pageSize }
}

function parsePositiveInteger(value, fallback, label) {
  if (value === undefined) return fallback

  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    throw new ApiError(400, `${label} must be a positive integer`, 'VALIDATION_ERROR')
  }

  const parsedValue = Number(value)
  if (!Number.isSafeInteger(parsedValue)) {
    throw new ApiError(400, `${label} must be a safe integer`, 'VALIDATION_ERROR')
  }

  return parsedValue
}

export function validateUuidParam(paramName, label = paramName) {
  return function uuidParamValidator(request, _response, next) {
    try {
      request.params[paramName] = parseUuid(request.params[paramName], label)
    } catch (error) {
      return next(error)
    }

    return next()
  }
}

export function validatePagination(request, _response, next) {
  try {
    request.pagination = parsePagination(request.query)
  } catch (error) {
    return next(error)
  }

  return next()
}
