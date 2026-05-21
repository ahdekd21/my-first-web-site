import { useState } from 'react'
import type { PromptEntry, RelationType, LinkedEntry } from '../types'

const RELATION_LABELS: Record<RelationType, string> = {
  related: 'Related',
  before: 'Before',
  after: 'After',
  variation: 'Variation',
}

const RELATION_COLORS: Record<RelationType, string> = {
  related: 'text-slate-400',
  before: 'text-blue-400',
  after: 'text-blue-400',
  variation: 'text-orange-400',
}

interface Props {
  currentId: string
  links: LinkedEntry[]
  allEntries: PromptEntry[]
  onAdd: (toId: string, type: RelationType) => void
  onRemove: (toId: string) => void
  onNavigate: (id: string) => void
}

export function LinkPanel({ currentId, links, allEntries, onAdd, onRemove, onNavigate }: Props) {
  const [search, setSearch] = useState('')
  const [selectedType, setSelectedType] = useState<RelationType>('related')

  const linkedIds = new Set(links.map((l) => l.id))
  const candidates = allEntries.filter(
    (e) => e.id !== currentId && !linkedIds.has(e.id) &&
      (search === '' || e.title.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="space-y-3">
      {/* current links */}
      {links.length > 0 && (
        <div className="space-y-1.5">
          {links.map((link) => {
            const entry = allEntries.find((e) => e.id === link.id)
            if (!entry) return null
            return (
              <div key={link.id} className="flex items-center gap-2 p-2 bg-slate-900 rounded-lg border border-slate-800">
                <span className={`text-xs font-medium ${RELATION_COLORS[link.relation_type]}`}>
                  {RELATION_LABELS[link.relation_type]}
                </span>
                <button
                  onClick={() => onNavigate(link.id)}
                  className="flex-1 text-left text-sm text-slate-300 hover:text-white truncate transition-colors"
                >
                  {entry.title || <em className="text-slate-500">Untitled</em>}
                </button>
                <button
                  onClick={() => onRemove(link.id)}
                  className="text-slate-600 hover:text-red-400 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* add link */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search entries to link…"
            className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
          />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as RelationType)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            {Object.entries(RELATION_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        {search && candidates.length > 0 && (
          <div className="bg-slate-900 border border-slate-700 rounded-lg max-h-36 overflow-y-auto">
            {candidates.slice(0, 10).map((e) => (
              <button
                key={e.id}
                onClick={() => { onAdd(e.id, selectedType); setSearch('') }}
                className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 truncate border-b border-slate-800 last:border-0"
              >
                {e.title || <em className="text-slate-500">Untitled</em>}
              </button>
            ))}
          </div>
        )}
        {search && candidates.length === 0 && (
          <p className="text-xs text-slate-600 px-1">No matching entries</p>
        )}
      </div>
    </div>
  )
}
