const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const API_BASE_URL = configuredBaseUrl.replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Backend API is unreachable. Check that the backend is running.', {
      code: 'API_UNAVAILABLE',
    })
  }

  const payload = await response.json().catch(() => null)
  if (!response.ok || payload?.success === false) {
    const code = payload?.error?.code || 'API_ERROR'
    const message = code === 'DATABASE_UNAVAILABLE'
      ? 'MongoDB is unavailable. Saved records could not be loaded or changed.'
      : payload?.error?.message || `Request failed with status ${response.status}.`
    throw new ApiError(message, { status: response.status, code })
  }

  return payload
}

const queryString = (params = {}) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value)
  })
  const serialized = query.toString()
  return serialized ? `?${serialized}` : ''
}

const resource = (name) => ({
  list: (params) => request(`/${name}${queryString(params)}`),
  get: (id) => request(`/${name}/${encodeURIComponent(id)}`),
  create: (body) => request(`/${name}`, { method: 'POST', body }),
  update: (id, body) => request(`/${name}/${encodeURIComponent(id)}`, { method: 'PATCH', body }),
  remove: (id) => request(`/${name}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
})

export const api = {
  motors: resource('motors'),
  predictions: {
    ...resource('predictions'),
    predictWithModel: (motorId, inputReadings) => request(
      `/predictions/ml/${encodeURIComponent(motorId)}`,
      { method: 'POST', body: { inputReadings } },
    ),
    generateRuleBased: (motorId) => request(
      `/predictions/rule-based/${encodeURIComponent(motorId)}`,
      { method: 'POST' },
    ),
  },
  alerts: resource('alerts'),
  maintenance: resource('maintenance'),
}

export async function listRecords(resourceName, params = { limit: 100 }) {
  const requestParams = { ...params, page: params.page ?? 1, limit: params.limit ?? 100 }
  const firstPage = await api[resourceName].list(requestParams)
  const records = [...firstPage.data]
  const totalPages = firstPage.meta?.totalPages

  if (!Number.isInteger(totalPages) || totalPages <= 1) return records

  for (let page = Number(requestParams.page) + 1; page <= totalPages; page += 1) {
    const result = await api[resourceName].list({ ...requestParams, page })
    records.push(...result.data)
  }
  return records
}