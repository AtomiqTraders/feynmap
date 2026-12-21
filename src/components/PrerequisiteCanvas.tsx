"use client";

import { useMemo } from "react";
import {
  Background,
  Controls,
  Edge,
  Handle,
  MarkerType,
  Node,
  NodeProps,
  Position,
  ReactFlow,
} from "@xyflow/react";
import { CheckCircle2, CircleAlert, Sparkles } from "lucide-react";
import { getEffectiveStatus } from "@/lib/session";
import { DiagnosisResult, NodeStatus, PrereqNode } from "@/lib/types";

interface ConceptNodeData extends Record<string, unknown> {
  prereq: PrereqNode;
  effectiveStatus: NodeStatus;
  isSelected: boolean;
}

type ConceptFlowNode = Node<ConceptNodeData, "concept">;

function ConceptNode({ data }: NodeProps<ConceptFlowNode>) {
  const { prereq, effectiveStatus, isSelected } = data;

  const palette =
    effectiveStatus === "root"
      ? {
          badge: "Start Here",
          border: "border-[var(--node-root)]",
          softBg: "bg-[var(--node-root-soft)]",
          text: "text-[var(--node-root)]",
          Icon: CircleAlert,
        }
      : effectiveStatus === "shaky"
      ? {
          badge: "Needs Clarity",
          border: "border-[var(--node-shaky)]/60",
          softBg: "bg-[var(--node-shaky-soft)]",
          text: "text-[var(--node-shaky)]",
          Icon: Sparkles,
        }
      : {
          badge: effectiveStatus === "fixed" ? "Repaired" : "Clicking",
          border: "border-[var(--node-fixed)]/60",
          softBg: "bg-[var(--node-fixed-soft)]",
          text: "text-[var(--node-fixed)]",
          Icon: CheckCircle2,
        };

  const Icon = palette.Icon;

  return (
    <div
      className={`w-[235px] cursor-pointer rounded-2xl border bg-[var(--bg-surface)] p-3.5 shadow-xs transition ${
        isSelected
          ? "border-[var(--ink-primary)] ring-2 ring-[var(--ink-primary)]/15"
          : palette.border
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !bg-[var(--ink-muted)]"
      />

      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
          Layer {prereq.level + 1}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${palette.softBg} ${palette.text}`}
        >
          <Icon className="h-3 w-3" />
          {palette.badge}
        </span>
      </div>

      <p className="font-display text-sm font-bold leading-snug text-[var(--ink-primary)]">
        {prereq.label}
      </p>
      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--ink-muted)]">
        {prereq.summary}
      </p>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !bg-[var(--ink-muted)]"
      />
    </div>
  );
}

const nodeTypes = { concept: ConceptNode };

export function PrerequisiteCanvas({
  diagnosis,
  repairedIds,
  selectedNodeId,
  onSelectNode,
}: {
  diagnosis: DiagnosisResult;
  repairedIds: string[];
  selectedNodeId: string;
  onSelectNode: (id: string) => void;
}) {
  const { flowNodes, flowEdges } = useMemo(() => {
    const grouped = new Map<number, PrereqNode[]>();
    for (const node of diagnosis.nodes) {
      const lvl = typeof node.level === "number" ? node.level : 0;
      const list = grouped.get(lvl) ?? [];
      list.push(node);
      grouped.set(lvl, list);
    }

    const levels = Array.from(grouped.keys()).sort((a, b) => a - b);
    const computedNodes: ConceptFlowNode[] = [];
    const xGap = 275;
    const yGap = 165;

    levels.forEach((lvl, rowIdx) => {
      const row = grouped.get(lvl) ?? [];
      const rowWidth = (row.length - 1) * xGap;
      row.forEach((prereq, colIdx) => {
        computedNodes.push({
          id: prereq.id,
          type: "concept",
          position: {
            x: colIdx * xGap - rowWidth / 2,
            y: rowIdx * yGap,
          },
          data: {
            prereq,
            effectiveStatus: getEffectiveStatus(prereq, repairedIds),
            isSelected: prereq.id === selectedNodeId,
          },
        });
      });
    });

    const nodeIds = new Set(diagnosis.nodes.map((n) => n.id));
    const computedEdges: Edge[] = diagnosis.edges
      .filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target))
      .map((edge) => {
        const sourceNode = diagnosis.nodes.find((n) => n.id === edge.source);
        const sourceStatus = sourceNode
          ? getEffectiveStatus(sourceNode, repairedIds)
          : "shaky";
        const isResolved = sourceStatus === "fixed" || sourceStatus === "mastered";

        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          animated: !isResolved && edge.relation === "blocks",
          style: {
            stroke: isResolved ? "var(--node-fixed)" : "var(--ink-muted)",
            strokeWidth: isResolved ? 2 : 1.75,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isResolved ? "#2B7A5B" : "#7A8C85",
          },
        };
      });

    return { flowNodes: computedNodes, flowEdges: computedEdges };
  }, [diagnosis, repairedIds, selectedNodeId]);

  return (
    <div className="h-[380px] w-full overflow-hidden rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-canvas)] sm:h-[460px] lg:h-[560px] xl:h-[600px]">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        fitView
        fitViewOptions={{ padding: 0.28 }}
        proOptions={{ hideAttribution: true }}
        style={{ backgroundColor: "var(--bg-canvas)" }}
        onNodeClick={(_, node) => onSelectNode(node.id)}
      >
        <Background gap={22} size={1.3} bgColor="var(--bg-canvas)" color="var(--dot-grid)" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
