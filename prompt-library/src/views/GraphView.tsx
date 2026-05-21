import { useCallback, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
} from '@xyflow/react'
import type { Node, Edge, NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useLibraryStore } from '../store/useLibraryStore'
import type { PromptEntry, RelationType } from '../types'

const EDGE_STYLES: Record<RelationType, { stroke: string; strokeDasharray?: string; markerEnd?: boolean }> = {
  related: { stroke: '#64748b', strokeDasharray: '5,5' },
  before: { stroke: '#3b82f6', markerEnd: true },
  after: { stroke: '#3b82f6', markerEnd: true },
  variation: { stroke: '#f97316', strokeDasharray: '5,5' },
}

function PromptNode({ data }: NodeProps) {
  const entry = data.entry as PromptEntry
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 w-48 shadow-lg hover:border-indigo-500 transition-colors cursor-pointer">
      <Handle type="target" position={Position.Top} className="!bg-slate-600" />
      {entry.image && (
        <img src={entry.image} alt="" className="w-full h-20 object-cover rounded mb-2" />
      )}
      <p className="text-xs font-semibold text-slate-200 leading-snug line-clamp-2">
        {entry.title || <em className="text-slate-500">Untitled</em>}
      </p>
      {entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {entry.tags.slice(0, 3).map((t) => (
            <span key={t} className="text-[10px] bg-slate-700 text-slate-400 rounded-full px-1.5 py-0.5">{t}</span>
          ))}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-slate-600" />
    </div>
  )
}

const nodeTypes = { prompt: PromptNode }

interface Props {
  onNodeClick: (id: string) => void
}

export function GraphView({ onNodeClick }: Props) {
  const entries = useLibraryStore((s) => s.entries)

  const initialNodes: Node[] = useMemo(() =>
    entries.map((entry, i) => ({
      id: entry.id,
      type: 'prompt',
      position: {
        x: (i % 5) * 220 + 40,
        y: Math.floor(i / 5) * 200 + 40,
      },
      data: { entry },
    })),
    [entries]
  )

  const initialEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = []
    entries.forEach((entry) => {
      entry.linked_entries.forEach((link) => {
        const style = EDGE_STYLES[link.relation_type]
        edges.push({
          id: `${entry.id}-${link.id}`,
          source: link.relation_type === 'after' ? link.id : entry.id,
          target: link.relation_type === 'after' ? entry.id : link.id,
          style: {
            stroke: style.stroke,
            strokeDasharray: style.strokeDasharray,
          },
          markerEnd: style.markerEnd ? { type: 'arrowclosed' as const, color: style.stroke } : undefined,
          label: link.relation_type,
          labelStyle: { fill: '#64748b', fontSize: 10 },
          labelBgStyle: { fill: '#1e293b' },
        })
      })
    })
    return edges
  }, [entries])

  const [nodes, , onNodesChange] = useNodesState(initialNodes)
  const [edges, , onEdgesChange] = useEdgesState(initialEdges)

  const handleNodeClick = useCallback((_: unknown, node: Node) => {
    onNodeClick(node.id)
  }, [onNodeClick])

  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500">
        <div className="text-center space-y-2">
          <svg className="w-12 h-12 mx-auto opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <p className="text-sm">No entries to graph yet</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        colorMode="dark"
      >
        <Background color="#334155" gap={20} />
        <Controls />
        <MiniMap
          nodeColor="#334155"
          maskColor="rgba(0,0,0,0.6)"
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        />
      </ReactFlow>
    </div>
  )
}
