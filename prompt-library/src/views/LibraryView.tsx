import { useMemo } from 'react'
import { useLibraryStore } from '../store/useLibraryStore'
import { PromptCard } from '../components/PromptCard'
import { TagFilter } from '../components/TagFilter'

interface Props {
  onOpen: (id: string) => void
  onCreate: () => void
}

export function LibraryView({ onOpen, onCreate }: Props) {
  const entries = useLibraryStore((s) => s.entries)
  const filter = useLibraryStore((s) => s.filter)
  const setFilter = useLibraryStore((s) => s.setFilter)

  const allTags = useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => e.tags.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [entries])

  const filtered = useMemo(() => {
    let result = entries
    if (filter.query) {
      const q = filter.query.toLowerCase()
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.prompt_text.toLowerCase().includes(q)
      )
    }
    if (filter.tags.length > 0) {
      result = result.filter((e) =>
        filter.tags.every((t) => e.tags.includes(t))
      )
    }
    return [...result].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )
  }, [entries, filter])

  const handleTagClick = (tag: string) => {
    const already = filter.tags.includes(tag)
    setFilter({ tags: already ? filter.tags.filter((t) => t !== tag) : [...filter.tags, tag] })
  }

  return (
    <div className="flex flex-col h-full">
      {/* top bar */}
      <div className="flex items-center gap-3 p-4 border-b border-slate-800">
        <div className="relative flex-1 max-w-md">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search prompts… (⌘K)"
            value={filter.query}
            onChange={(e) => setFilter({ query: e.target.value })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <TagFilter allTags={allTags} selected={filter.tags} onChange={(tags) => setFilter({ tags })} />
        <span className="text-slate-500 text-sm ml-auto">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {/* selected tag pills */}
      {filter.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 px-4 pt-3">
          {filter.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 bg-indigo-900/50 text-indigo-300 border border-indigo-700 text-xs px-2 py-1 rounded-full">
              {tag}
              <button onClick={() => handleTagClick(tag)} className="hover:text-white">×</button>
            </span>
          ))}
          <button onClick={() => setFilter({ tags: [] })} className="text-xs text-slate-500 hover:text-slate-300">
            Clear all
          </button>
        </div>
      )}

      {/* grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500 gap-3">
            {entries.length === 0 ? (
              <>
                <svg className="w-12 h-12 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm">No prompts yet. Create your first one!</p>
              </>
            ) : (
              <p className="text-sm">No prompts match your filters.</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((entry) => (
              <PromptCard
                key={entry.id}
                entry={entry}
                onOpen={onOpen}
                onTagClick={handleTagClick}
              />
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={onCreate}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg shadow-indigo-900/50 flex items-center justify-center transition-colors z-40"
        title="New prompt (N)"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  )
}
