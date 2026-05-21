import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import type { PromptEntry, RelationType, FilterState } from '../types'
import { loadEntries } from '../hooks/useStorage'

interface LibraryStore {
  entries: PromptEntry[]
  filter: FilterState

  addEntry: (partial: Omit<PromptEntry, 'id' | 'created_at' | 'updated_at'>) => string
  updateEntry: (id: string, changes: Partial<Omit<PromptEntry, 'id' | 'created_at'>>) => void
  deleteEntry: (id: string) => void

  addLink: (fromId: string, toId: string, type: RelationType) => void
  removeLink: (fromId: string, toId: string) => void

  setFilter: (filter: Partial<FilterState>) => void
}

function now() {
  return new Date().toISOString()
}

export const useLibraryStore = create<LibraryStore>((set) => ({
  entries: loadEntries(),
  filter: { tags: [], query: '' },

  addEntry: (partial) => {
    const id = uuidv4()
    const ts = now()
    const entry: PromptEntry = {
      id,
      created_at: ts,
      updated_at: ts,
      ...partial,
    }
    set((s) => ({ entries: [...s.entries, entry] }))
    return id
  },

  updateEntry: (id, changes) => {
    set((s) => ({
      entries: s.entries.map((e) =>
        e.id === id ? { ...e, ...changes, updated_at: now() } : e
      ),
    }))
  },

  deleteEntry: (id) => {
    set((s) => ({
      entries: s.entries
        .filter((e) => e.id !== id)
        .map((e) => ({
          ...e,
          linked_entries: e.linked_entries.filter((l) => l.id !== id),
        })),
    }))
  },

  addLink: (fromId, toId, type) => {
    set((s) => ({
      entries: s.entries.map((e) => {
        if (e.id !== fromId) return e
        const alreadyLinked = e.linked_entries.some((l) => l.id === toId)
        if (alreadyLinked) return e
        return {
          ...e,
          linked_entries: [...e.linked_entries, { id: toId, relation_type: type }],
          updated_at: now(),
        }
      }),
    }))
  },

  removeLink: (fromId, toId) => {
    set((s) => ({
      entries: s.entries.map((e) => {
        if (e.id !== fromId) return e
        return {
          ...e,
          linked_entries: e.linked_entries.filter((l) => l.id !== toId),
          updated_at: now(),
        }
      }),
    }))
  },

  setFilter: (filter) => {
    set((s) => ({ filter: { ...s.filter, ...filter } }))
  },
}))
