export type RelationType = 'related' | 'before' | 'after' | 'variation'

export interface Footnote {
  anchor: string
  content: string
}

export interface LinkedEntry {
  id: string
  relation_type: RelationType
}

export interface PromptEntry {
  id: string
  title: string
  prompt_text: string
  image: string | null
  tags: string[]
  footnotes: Footnote[]
  linked_entries: LinkedEntry[]
  created_at: string
  updated_at: string
}

export interface FilterState {
  tags: string[]
  query: string
}
