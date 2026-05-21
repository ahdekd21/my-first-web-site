import type { Footnote } from '../types'

interface Props {
  footnotes: Footnote[]
  onChange: (footnotes: Footnote[]) => void
}

export function FootnoteEditor({ footnotes, onChange }: Props) {
  const add = () => {
    onChange([...footnotes, { anchor: String(footnotes.length + 1), content: '' }])
  }

  const update = (index: number, content: string) => {
    onChange(footnotes.map((f, i) => (i === index ? { ...f, content } : f)))
  }

  const remove = (index: number) => {
    const updated = footnotes
      .filter((_, i) => i !== index)
      .map((f, i) => ({ ...f, anchor: String(i + 1) }))
    onChange(updated)
  }

  return (
    <div className="space-y-2">
      {footnotes.map((fn, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="mt-2 text-xs text-indigo-400 font-mono w-6 shrink-0">[^{fn.anchor}]</span>
          <input
            type="text"
            value={fn.content}
            onChange={(e) => update(i, e.target.value)}
            placeholder="Footnote text…"
            className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => remove(i)}
            className="mt-1.5 text-slate-500 hover:text-red-400 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add footnote
      </button>
    </div>
  )
}
