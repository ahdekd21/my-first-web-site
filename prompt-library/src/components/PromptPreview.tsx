import type { Footnote } from '../types'

interface Props {
  text: string
  footnotes: Footnote[]
}

export function PromptPreview({ text, footnotes }: Props) {
  // Render text with [^n] replaced by superscript anchors
  const parts = text.split(/(\[\^\w+\])/g)

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-y-auto">
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
          {parts.map((part, i) => {
            const match = part.match(/^\[\^(\w+)\]$/)
            if (match) {
              return (
                <sup key={i} className="text-indigo-400 font-semibold text-xs cursor-default" title={`Footnote ${match[1]}`}>
                  [{match[1]}]
                </sup>
              )
            }
            return <span key={i}>{part}</span>
          })}
        </p>
      </div>

      {footnotes.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1.5">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-2">Footnotes</p>
          {footnotes.map((fn) => (
            <div key={fn.anchor} className="flex gap-2 text-sm">
              <span className="text-indigo-400 font-mono shrink-0">[^{fn.anchor}]</span>
              <span className="text-slate-400">{fn.content || <em className="text-slate-600">Empty</em>}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
