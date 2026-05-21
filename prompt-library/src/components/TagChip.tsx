interface Props {
  tag: string
  onClick?: () => void
  removable?: boolean
  onRemove?: () => void
  active?: boolean
}

export function TagChip({ tag, onClick, removable, onRemove, active }: Props) {
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer select-none transition-colors
        ${active
          ? 'bg-indigo-500 text-white'
          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
        }`}
    >
      {tag}
      {removable && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove?.() }}
          className="ml-0.5 hover:text-white leading-none"
        >
          ×
        </button>
      )}
    </span>
  )
}
