import mongoose from 'mongoose'

export class ApiError extends Error {
  constructor(statusCode, code, message, details) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.details = details
  }
}

export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next)
}

export const sendSuccess = (res, statusCode, data, meta) => {
  const response = { success: true, data }
  if (meta) response.meta = meta
  return res.status(statusCode).json(response)
}

export const validatePayload = async (Model, payload, document) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApiError(400, 'INVALID_BODY', 'Request body must be a JSON object')
  }

  if (Object.keys(payload).length === 0) {
    throw new ApiError(400, 'EMPTY_BODY', 'Request body must include at least one field')
  }

  const allowedFields = new Set(Object.keys(Model.schema.paths).filter((path) => (
    !['_id', '__v', 'createdAt', 'updatedAt'].includes(path)
  )))
  const unknownFields = Object.keys(payload).filter((field) => !allowedFields.has(field))
  if (unknownFields.length) {
    throw new ApiError(400, 'UNKNOWN_FIELDS', 'Request contains unsupported fields', unknownFields)
  }

  const target = document || new Model()
  target.set(payload)
  await target.validate()
  return target
}

export const notFoundHandler = (req, res) => sendFailure(
  res,
  404,
  'ROUTE_NOT_FOUND',
  `No API route for ${req.method} ${req.path}`
)

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error)

  if (error instanceof ApiError) {
    return sendFailure(res, error.statusCode, error.code, error.message, error.details)
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.values(error.errors).map(({ path, message }) => ({ path, message }))
    return sendFailure(res, 400, 'VALIDATION_ERROR', 'Request validation failed', details)
  }

  if (error?.code === 11000) {
    return sendFailure(res, 409, 'DUPLICATE_RESOURCE', 'A record with that unique value already exists')
  }

  if (error instanceof mongoose.Error.CastError) {
    return sendFailure(res, 400, 'INVALID_VALUE', 'A request value has an invalid format')
  }

  if (error?.name === 'MongooseServerSelectionError' || error?.name === 'MongoServerSelectionError') {
    return sendFailure(res, 503, 'DATABASE_UNAVAILABLE', 'Database is currently unavailable')
  }

  if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) {
    return sendFailure(res, 400, 'INVALID_JSON', 'Request body contains invalid JSON')
  }

  if (error?.name === 'MongooseError' && String(error.message).includes('buffering timed out')) {
    return sendFailure(res, 503, 'DATABASE_UNAVAILABLE', 'Database is currently unavailable')
  }

  console.error('API request failed:', error?.name || 'UnknownError')
  return sendFailure(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred')
}

const sendFailure = (res, statusCode, code, message, details) => {
  const error = { code, message }
  if (details) error.details = details
  return res.status(statusCode).json({ success: false, error })
}