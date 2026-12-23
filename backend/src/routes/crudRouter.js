import express from 'express'
import mongoose from 'mongoose'
import { ApiError, asyncHandler, sendSuccess, validatePayload } from '../utils/api.js'

const positiveInteger = (value, fallback, name, maximum) => {
  if (value === undefined) return fallback
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw new ApiError(400, 'INVALID_PAGINATION', `${name} must be an integer from 1 to ${maximum}`)
  }
  return parsed
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const findByIdentifier = async (Model, identifier, businessKey) => {
  if (businessKey) {
    const byBusinessKey = await Model.findOne({ [businessKey]: identifier })
    if (byBusinessKey) return byBusinessKey
  }
  if (!mongoose.isValidObjectId(identifier)) return null
  return Model.findById(identifier)
}

export default function createCrudRouter({
  Model,
  filters = [],
  searchFields = [],
  businessKey,
  put = false,
  methods = ['list', 'read', 'create', 'update', 'delete']
}) {
  const router = express.Router()

  if (methods.includes('list')) {
    router.get('/', asyncHandler(async (req, res) => {
      const page = positiveInteger(req.query.page, 1, 'page', 1000000)
      const limit = positiveInteger(req.query.limit, 20, 'limit', 100)
      const query = {}

      for (const field of filters) {
        if (req.query[field] === undefined) continue
        const value = String(req.query[field])
        if (value.length > 120) throw new ApiError(400, 'INVALID_FILTER', `${field} filter is too long`)
        const enumValues = Model.schema.path(field)?.enumValues || []
        if (enumValues.length && !enumValues.includes(value)) {
          throw new ApiError(400, 'INVALID_FILTER', `${field} filter has an unsupported value`)
        }
        query[field] = value
      }

      if (req.query.q !== undefined) {
        const search = String(req.query.q).trim()
        if (!search || search.length > 100) {
          throw new ApiError(400, 'INVALID_SEARCH', 'q must contain between 1 and 100 characters')
        }
        const expression = new RegExp(escapeRegex(search), 'i')
        query.$or = searchFields.map((field) => ({ [field]: expression }))
      }

      const [data, total] = await Promise.all([
        Model.find(query).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
        Model.countDocuments(query)
      ])
      return sendSuccess(res, 200, data, {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      })
    }))
  }

  if (methods.includes('create')) {
    router.post('/', asyncHandler(async (req, res) => {
      const document = await validatePayload(Model, req.body)
      await document.save()
      return sendSuccess(res, 201, document)
    }))
  }

  if (methods.includes('read')) {
    router.get('/:id', asyncHandler(async (req, res) => {
      const document = await findByIdentifier(Model, req.params.id, businessKey)
      if (!document) throw new ApiError(404, 'RESOURCE_NOT_FOUND', 'Requested record was not found')
      return sendSuccess(res, 200, document)
    }))
  }

  if (methods.includes('update')) {
    const updateHandler = (replace) => asyncHandler(async (req, res) => {
      const document = await findByIdentifier(Model, req.params.id, businessKey)
      if (!document) throw new ApiError(404, 'RESOURCE_NOT_FOUND', 'Requested record was not found')

      if (replace) {
        const replacement = await validatePayload(Model, req.body)
        const fields = Object.keys(Model.schema.paths).filter((path) => (
          !['_id', '__v', 'createdAt', 'updatedAt'].includes(path)
        ))
        for (const field of fields) {
          document.set(field, Object.hasOwn(req.body, field) ? replacement.get(field) : undefined)
        }
      } else {
        await validatePayload(Model, req.body, document)
      }

      await document.save()
      return sendSuccess(res, 200, document)
    })

    router.patch('/:id', updateHandler(false))
    if (put) router.put('/:id', updateHandler(true))
  }

  if (methods.includes('delete')) {
    router.delete('/:id', asyncHandler(async (req, res) => {
      const document = await findByIdentifier(Model, req.params.id, businessKey)
      if (!document) throw new ApiError(404, 'RESOURCE_NOT_FOUND', 'Requested record was not found')
      await document.deleteOne()
      return sendSuccess(res, 200, { id: document.id })
    }))
  }

  return router
}