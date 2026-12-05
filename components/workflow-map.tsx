'use client'

import { Background, Controls, Handle, MiniMap, Position, ReactFlow, type NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useReducedMotion } from 'framer-motion'
import { useInteractionPreferences } from './interaction-preferences'

type WorkflowMapProps = { steps: string[] }

function FlowNode({ data }: NodeProps) {
  return <div className="flow-node"><Handle type="target" position={Position.Left} /><div>{String(data.label)}</div><Handle type="source" position={Position.Right} /></div>
}

const nodeTypes = { flow: FlowNode }

export function WorkflowMap({ steps }: WorkflowMapProps) {
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const nodes = steps.map((label, index) => ({ id: String(index), position: { x: 30 + index * 195, y: 110 }, data: { label }, type: 'flow' }))
  const edges = steps.slice(1).map((_, index) => ({ id: `edge-${index}`, source: String(index), target: String(index + 1), animated: !systemReduce && !reduceMotion, style: { stroke: 'var(--accent)', strokeWidth: 1.5 } }))
  return <div>
    <div className="flow-wrap"><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: .25 }} nodesDraggable={false} nodesConnectable={false} elementsSelectable><Background gap={18} size={1} color="var(--line)" /><Controls showInteractive={false} /><MiniMap pannable zoomable /></ReactFlow></div>
    <p className="flow-controls">Interactive process flow — use the controls to zoom and inspect the steps.</p>
  </div>
}
