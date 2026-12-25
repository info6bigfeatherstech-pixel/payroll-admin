import { Prisma } from '@prisma/client'
import { ApiError } from '../utils/api-error.js'

const prismaErrorResponses = {
  P2000: [400, 'A field value exceeds the allowed length', 'VALIDATION_ERROR'],
  P2002: [409, 'A record with one of these unique values already exists', 'CONFLICT'],
  P2003: [400, 'A referenced record does not exist', 'INVALID_REFERENCE'],
  P2011: [400, 'A required field is missing', 'VALIDATION_ERROR'],
  P2012: [400, 'A required field is missing', 'VALIDATION_ERROR'],
  P2014: [409, 'The change violates a required relationship', 'RELATION_CONFLICT'],
  P2023: [400, 'A supplied identifier is invalid', 'VALIDATION_ERROR'],
  P2025: [404, 'Record not found', 'NOT_FOUND'],
}

export function errorHandler(error, _request, response, _next) {
  if (response.headersSent) {
    return _next(error)
  }

  let statusCode = 500
  let message = 'Internal server error'
  let code = 'INTERNAL_SERVER_ERROR'

  if (error instanceof ApiError) {
    statusCode = error.statusCode
    message = error.message
    code = error.code
  } else if (error instanceof Prisma.PrismaClientKnownRequestError && prismaErrorResponses[error.code]) {
    const mappedError = prismaErrorResponses[error.code]
    statusCode = mappedError[0]
    message = mappedError[1]
    code = mappedError[2]
  } else if (error?.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body contains invalid JSON'
    code = 'INVALID_JSON'
  } else if (error?.type === 'entity.too.large') {
    statusCode = 413
    message = 'Request body exceeds the allowed size'
    code = 'PAYLOAD_TOO_LARGE'
  } else if (Number.isInteger(error?.statusCode) && error.statusCode >= 400 && error.statusCode < 600) {
    statusCode = error.statusCode
    message = statusCode === 404 ? 'Route not found' : error.message
    code = statusCode === 404 ? 'NOT_FOUND' : 'REQUEST_ERROR'
  }

  if (statusCode === 500) {
    console.error(error)
  }

  return response.status(statusCode).json({
    error: {
      code,
      message,
    },
  })
}
