import { useEffect, useState } from 'react'

export function useFetch(fn, deps = []) {
  const [state, set] = useState({ data: null, loading: true, error: null })
  useEffect(() => {
    let ok = true
    set((s) => ({ ...s, loading: true, error: null }))
    fn()
      .then((data) => ok && set({ data, loading: false, error: null }))
      .catch((error) => ok && set({ data: null, loading: false, error }))
    return () => { ok = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}
