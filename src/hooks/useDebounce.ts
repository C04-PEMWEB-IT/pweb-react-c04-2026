import { useEffect, useState } from 'react'

/** Mengembalikan nilai yang hanya berubah setelah `delay` ms tanpa perubahan baru. */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debounced
}
