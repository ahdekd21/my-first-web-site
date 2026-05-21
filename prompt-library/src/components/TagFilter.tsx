import { useState, useRef, useEffect } from 'react'
import { TagChip } from './TagChip'

interface Props {
  allTags: string[]
  selected: string[]
  onChange: (tags: string[]) => void
}

export function TagFilter({ allTags, selected, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const toggle = (tag: string) => {
    onChange(selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag])
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:border-slate-500 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a2 2 0 012-2z" />
        </svg>
        Tags
        {selected.length > 0 && (
          <span className="bg-indigo-600 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
            {selected.length}
          </span>
        )}
      </button>

      {open && allTags.length > 0 && (
        <div className="absolute top-full mt-2 left-0 z-50 bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl min-w-48 flex flex-wrap gap-2">
          {allTags.map((tag) => (
            <TagChip
              key={tag}
              tag={tag}
              active={selected.includes(tag)}
              onClick={() => toggle(tag)}
            />
          ))}
        </div>
      )}

      {allTags.length === 0 && open && (
        <div className="absolute top-full mt-2 left-0 z-50 bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl text-slate-500 text-sm">
          No tags yet
        </div>
      )}
    </div>
  )
}
