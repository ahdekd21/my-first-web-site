import { useState, useEffect, useMemo } from 'react'
import { useLibraryStore } from '../store/useLibraryStore'
import type { PromptEntry, RelationType } from '../types'
import { ImageUpload } from '../components/ImageUpload'
import { TagInput } from '../components/TagInput'
import { FootnoteEditor } from '../components/FootnoteEditor'
import { LinkPanel } from '../components/LinkPanel'
import { PromptPreview } from '../components/PromptPreview'

interface Props {
  entryId: string | null  // null = new entry
  onClose: () => void
  onNavigate: (id: string) => void
}

const EMPTY: Omit<PromptEntry, 'id' | 'created_at' | 'updated_at'> = {
  title: '',
  prompt_text: '',
  image: null,
  tags: [],
  footnotes: [],
  linked_entries: [],
}

export function EntryDetailView({ entryId, onClose, onNavigate }: Props) {
  const entries = useLibraryStore((s) => s.entries)
  const addEntry = useLibraryStore((s) => s.addEntry)
  const updateEntry = useLibraryStore((s) => s.updateEntry)
  const deleteEntry = useLibraryStore((s) => s.deleteEntry)
  const addLink = useLibraryStore((s) => s.addLink)
  const removeLink = useLibraryStore((s) => s.removeLink)

  const existing = entryId ? entries.find((e) => e.id === entryId) ?? null : null

  const [form, setForm] = useState(() =>
    existing ? {
      title: existing.title,
      prompt_text: existing.prompt_text,
      image: existing.image,
      tags: existing.tags,
      footnotes: existing.footnotes,
      linked_entries: existing.linked_entries,
    } : { ...EMPTY }
  )

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(entryId)

  // Sync linked_entries from store when navigating (other entry may have been updated)
  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title,
        prompt_text: existing.prompt_text,
        image: existing.image,
        tags: existing.tags,
        footnotes: existing.footnotes,
        linked_entries: existing.linked_entries,
      })
      setSavedId(existing.id)
    }
  }, [entryId]) // eslint-disable-line react-hooks/exhaustive-deps

  const allTags = useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => e.tags.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [entries])

  const patch = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: val }))
  }

  const handleSave = () => {
    if (savedId) {
      updateEntry(savedId, form)
    } else {
      const id = addEntry(form)
      setSavedId(id)
    }
  }

  const handleDelete = () => {
    if (savedId) {
      deleteEntry(savedId)
      onClose()
    }
  }

  const handleAddLink = (toId: string, type: RelationType) => {
    if (savedId) {
      addLink(savedId, toId, type)
    } else {
      patch('linked_entries', [...form.linked_entries, { id: toId, relation_type: type }])
    }
  }

  const handleRemoveLink = (toId: string) => {
    if (savedId) {
      removeLink(savedId, toId)
    } else {
      patch('linked_entries', form.linked_entries.filter((l) => l.id !== toId))
    }
  }

  // Auto-save on form change (if already saved)
  useEffect(() => {
    if (!savedId) return
    const t = setTimeout(() => updateEntry(savedId, form), 600)
    return () => clearTimeout(t)
  }, [form]) // eslint-disable-line react-hooks/exhaustive-deps

  const currentLinks = savedId
    ? (entries.find((e) => e.id === savedId)?.linked_entries ?? form.linked_entries)
    : form.linked_entries

  return (
    <div className="flex flex-col h-full">
      {/* header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800 shrink-0">
        <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-sm text-slate-400 flex-1 truncate">
          {form.title || <em>New Entry</em>}
        </span>
        <div className="flex items-center gap-2">
          {!savedId && (
            <button
              onClick={handleSave}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg transition-colors"
            >
              Save
            </button>
          )}
          {savedId && (
            <>
              <span className="text-xs text-green-500 opacity-70">Auto-saved</span>
              {showDeleteConfirm ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Delete?</span>
                  <button onClick={handleDelete} className="text-xs px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded">Yes</button>
                  <button onClick={() => setShowDeleteConfirm(false)} className="text-xs px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded">No</button>
                </div>
              ) : (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-slate-600 hover:text-red-400 transition-colors"
                  title="Delete entry"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* split pane */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT: form */}
        <div className="w-1/2 overflow-y-auto border-r border-slate-800 p-4 space-y-5">
          {/* title */}
          <div>
            <label className="block text-xs text-slate-500 font-medium mb-1.5 uppercase tracking-wider">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => patch('title', e.target.value)}
              placeholder="Prompt title…"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* prompt text */}
          <div>
            <label className="block text-xs text-slate-500 font-medium mb-1.5 uppercase tracking-wider">
              Prompt <span className="normal-case text-slate-600 ml-1">use [^1] for footnotes</span>
            </label>
            <textarea
              value={form.prompt_text}
              onChange={(e) => patch('prompt_text', e.target.value)}
              placeholder="Write your prompt here…"
              rows={10}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none font-mono leading-relaxed"
            />
          </div>

          {/* image */}
          <div>
            <label className="block text-xs text-slate-500 font-medium mb-1.5 uppercase tracking-wider">Image</label>
            <ImageUpload value={form.image} onChange={(v) => patch('image', v)} />
          </div>

          {/* tags */}
          <div>
            <label className="block text-xs text-slate-500 font-medium mb-1.5 uppercase tracking-wider">Tags</label>
            <TagInput value={form.tags} onChange={(v) => patch('tags', v)} suggestions={allTags} />
          </div>

          {/* footnotes */}
          <div>
            <label className="block text-xs text-slate-500 font-medium mb-1.5 uppercase tracking-wider">Footnotes</label>
            <FootnoteEditor footnotes={form.footnotes} onChange={(v) => patch('footnotes', v)} />
          </div>

          {/* links */}
          <div>
            <label className="block text-xs text-slate-500 font-medium mb-1.5 uppercase tracking-wider">Linked Entries</label>
            <LinkPanel
              currentId={savedId ?? '__new__'}
              links={currentLinks}
              allEntries={entries}
              onAdd={handleAddLink}
              onRemove={handleRemoveLink}
              onNavigate={onNavigate}
            />
          </div>
        </div>

        {/* RIGHT: preview */}
        <div className="w-1/2 overflow-y-auto p-4">
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-3">Preview</p>
          <PromptPreview text={form.prompt_text} footnotes={form.footnotes} />
        </div>
      </div>
    </div>
  )
}
