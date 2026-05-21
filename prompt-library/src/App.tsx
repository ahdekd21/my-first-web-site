import { useState, useEffect } from 'react'
import { useLibraryStore } from './store/useLibraryStore'
import { useAutoSave } from './hooks/useStorage'
import { LibraryView } from './views/LibraryView'
import { EntryDetailView } from './views/EntryDetailView'
import { GraphView } from './views/GraphView'

type ActiveView = 'library' | 'detail' | 'graph'

export default function App() {
  const entries = useLibraryStore((s) => s.entries)
  const setFilter = useLibraryStore((s) => s.setFilter)

  useAutoSave(entries)

  const [view, setView] = useState<ActiveView>('library')
  const [openEntryId, setOpenEntryId] = useState<string | null>(null)
  const [sidebarEntryId, setSidebarEntryId] = useState<string | null>(null)

  const openEntry = (id: string) => {
    setOpenEntryId(id)
    setView('detail')
  }

  const createEntry = () => {
    setOpenEntryId(null)
    setView('detail')
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setView('library')
        setFilter({ query: '' })
        setTimeout(() => {
          const el = document.querySelector<HTMLInputElement>('input[placeholder*="Search"]')
          el?.focus()
          el?.select()
        }, 50)
      }
      if (e.key === 'n' && !isInputFocused()) {
        createEntry()
      }
      if (e.key === 'Escape') {
        setSidebarEntryId(null)
        if (view === 'detail') setView('library')
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [view]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden">
      <header className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 shrink-0 bg-slate-900">
        <button
          onClick={() => setView('library')}
          className="flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white mr-4"
        >
          <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Prompt Library
        </button>

        <nav className="flex items-center gap-1">
          <button
            onClick={() => setView('library')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              view === 'library' || view === 'detail' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Library
          </button>
          <button
            onClick={() => { setView('graph'); setSidebarEntryId(null) }}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-1.5 ${
              view === 'graph' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Graph
          </button>
        </nav>

        <div className="ml-auto text-xs text-slate-600">
          ⌘K search · N new · Esc back
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex">
        {view === 'library' && (
          <div className="flex-1 overflow-hidden">
            <LibraryView onOpen={openEntry} onCreate={createEntry} />
          </div>
        )}

        {view === 'detail' && (
          <div className="flex-1 overflow-hidden">
            <EntryDetailView
              entryId={openEntryId}
              onClose={() => setView('library')}
              onNavigate={(id) => setOpenEntryId(id)}
            />
          </div>
        )}

        {view === 'graph' && (
          <>
            <div className="flex-1 overflow-hidden">
              <GraphView onNodeClick={(id) => setSidebarEntryId(id)} />
            </div>
            {sidebarEntryId && (
              <div className="w-96 border-l border-slate-800 overflow-hidden flex flex-col">
                <EntryDetailView
                  entryId={sidebarEntryId}
                  onClose={() => setSidebarEntryId(null)}
                  onNavigate={(id) => setSidebarEntryId(id)}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function isInputFocused() {
  const el = document.activeElement
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  )
}
