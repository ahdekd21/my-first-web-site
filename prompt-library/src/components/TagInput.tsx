import { useState, useRef, useEffect } from 'react'
import { TagChip } from './TagChip'

interface Props {
  value: string[]
  onChange: (tags: string[]) => void
  suggestions: string[]
}

export function TagInput({ value, onChange, suggestions }: Props) {
  const [input, setInput] = useState('')
  const [showSugg, setShowSugg] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const filtered = suggestions.filter(
    (s) => !value.includes(s) && s.toLowerCase().includes(input.toLowerCase())
  )

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowSugg(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const add = (tag: string) => {
    const clean = tag.trim().toLowerCase()
    if (clean && !value.includes(clean)) onChange([...value, clean])
    setInput('')
    setShowSugg(false)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
      e.preventDefault()
      add(input)
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div ref={ref} className="relative">
      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-900 border border-slate-700 rounded-lg focus-within:border-indigo-500 transition-colors min-h-10">
        {value.map((tag) => (
          <TagChip key={tag} tag={tag} removable onRemove={() => onChange(value.filter((t) => t !== tag))} />
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); setShowSugg(true) }}
          onFocus={() => setShowSugg(true)}
          onKeyDown={handleKey}
          placeholder={value.length === 0 ? 'Add tags…' : ''}
          className="flex-1 min-w-24 bg-transparent text-sm text-slate-200 placeholder-slate-600 outline-none"
        />
      </div>
      {showSugg && filtered.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-40 overflow-y-auto">
          {filtered.map((s) => (
            <button
              key={s}
              onMouseDown={(e) => { e.preventDefault(); add(s) }}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
