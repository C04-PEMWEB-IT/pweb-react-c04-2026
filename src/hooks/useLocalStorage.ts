import { useEffect, useState } from 'react'

type SetValue<T> = (value: T | ((current: T) => T)) => void

/**
 * State React yang otomatis dibaca dari / ditulis ke localStorage.
 * Penulisan dilakukan di useEffect agar tidak mengganggu render.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>] {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue
    try {
      const stored = window.localStorage.getItem(key)
      return stored === null ? initialValue : (JSON.parse(stored) as T)
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Abaikan kuota penuh / localStorage nonaktif: state tetap dipakai.
    }
  }, [key, value])

  return [value, setValue]
}
