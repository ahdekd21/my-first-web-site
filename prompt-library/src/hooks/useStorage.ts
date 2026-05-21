import { useEffect, useRef } from 'react'
import type { PromptEntry } from '../types'

const STORAGE_KEY = 'prompt-library'

export function loadEntries(): PromptEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as PromptEntry[]
  } catch {
    return []
  }
}

export function saveEntries(entries: PromptEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // storage quota exceeded — silent fail
  }
}

export function useAutoSave(entries: PromptEntry[], debounceMs = 500) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      saveEntries(entries)
    }, debounceMs)

    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [entries, debounceMs])
}
