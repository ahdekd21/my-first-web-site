import type { PromptEntry } from '../types'
import { TagChip } from './TagChip'

interface Props {
  entry: PromptEntry
  onOpen: (id: string) => void
  onTagClick: (tag: string) => void
}

export function PromptCard({ entry, onOpen, onTagClick }: Props) {
  const previewLines = entry.prompt_text.split('\n').slice(0, 3).join('\n')

  return (
    <div
      onClick={() => onOpen(entry.id)}
      className="group relative bg-slate-800 border border-slate-700 rounded-xl p-4 cursor-pointer hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-900/20 transition-all flex flex-col gap-3"
    >
      {entry.image && (
        <img
          src={entry.image}
          alt=""
          className="w-full h-32 object-cover rounded-lg"
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-100 text-sm leading-snug line-clamp-2">
          {entry.title || <span className="text-slate-500 italic">Untitled</span>}
        </h3>
        {entry.linked_entries.length > 0 && (
          <span className="shrink-0 bg-indigo-900/60 text-indigo-300 text-xs font-medium px-1.5 py-0.5 rounded-full border border-indigo-700">
            {entry.linked_entries.length} link{entry.linked_entries.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {previewLines && (
        <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 whitespace-pre-wrap">
          {previewLines}
        </p>
      )}

      {entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-auto">
          {entry.tags.map((tag) => (
            <TagChip
              key={tag}
              tag={tag}
              onClick={() => onTagClick(tag)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
