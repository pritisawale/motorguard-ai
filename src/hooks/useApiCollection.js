import { useCallback, useEffect, useState } from 'react'
import { listRecords } from '../services/api.js'

const DEFAULT_LIST_PARAMS = { limit: 100 }

export function useApiCollection(resourceName, params = DEFAULT_LIST_PARAMS) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setItems(await listRecords(resourceName, params))
    } catch (requestError) {
      setItems([])
      setError(requestError)
    } finally {
      setLoading(false)
    }
  }, [params, resourceName])

  useEffect(() => {
    reload()
  }, [reload])

  return { items, loading, error, reload }
}