// components/InvestigationGraph.tsx
"use client";

import React, { useEffect, useMemo } from "react";
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useReactFlow,
  NodeTypes,
  MarkerType,
  Node,
  Handle,
  Position,
  NodeProps, // Import NodeProps for better typing
} from "reactflow";
import dagre from "dagre";
import "reactflow/dist/style.css";
import { GraphContext } from "@/lib/schema-types";
import { User, FileText, ImageIcon, BrainCircuit } from "lucide-react";

// --- CONSTANTS MOVED OUTSIDE THE COMPONENT ---

const iconProps = {
  size: 20,
  className:
    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white",
};

// Define a more specific type for our custom node props
type CustomNodeProps = NodeProps & {
  icon: React.ReactNode;
  bgColorClass: string;
};

const CustomNode = ({ data, icon, bgColorClass, type }: CustomNodeProps) => {
  const shortenedLabel =
    data.label.length > 30
      ? `${data.label.slice(0, 15)}...${data.label.slice(-10)}`
      : data.label;

  // Check if the node is an author to make it clickable
  const isClickable = type === "AUTHOR";

  return (
    <div
      className={`relative flex items-center gap-3 p-3 rounded-lg bg-gray-800 border border-gray-600 shadow-lg w-52 transition-colors ${
        isClickable ? "cursor-pointer hover:border-blue-500" : ""
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-500" />
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center relative ${bgColorClass}`}
      >
        {icon}
      </div>
      <div
        className="text-white text-sm font-medium truncate"
        title={data.label}
      >
        {shortenedLabel}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500" />
    </div>
  );
};

const nodeTypes: NodeTypes = {
  AUTHOR: (props: NodeProps) => (
    <CustomNode {...props} icon={<User {...iconProps} />} bgColorClass="bg-blue-500" />
  ),
  EVIDENCE: (props: NodeProps) => (
    <CustomNode {...props} icon={<FileText {...iconProps} />} bgColorClass="bg-green-500" />
  ),
  MEDIA: (props: NodeProps) => (
    <CustomNode {...props} icon={<ImageIcon {...iconProps} />} bgColorClass="bg-purple-500" />
  ),
  ANALYSIS: (props: NodeProps) => (
    <CustomNode {...props} icon={<BrainCircuit {...iconProps} />} bgColorClass="bg-yellow-500" />
  ),
};

// --- MAIN COMPONENT ---
export default function InvestigationGraph({
  graphData,
}: {
  graphData: GraphContext;
}) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    setTimeout(() => fitView({ padding: 0.2, duration: 800 }), 100);
  }, [graphData, fitView]);

  const { nodes, edges } = useMemo(() => {
    if (!graphData || !graphData.nodes || graphData.nodes.length === 0) {
      return { nodes: [], edges: [] };
    }

    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: "TB", ranksep: 80, nodesep: 60 });

    graphData.nodes.forEach((node) => {
      dagreGraph.setNode(node.id, { width: 220, height: 80 });
    });

    const uniqueEdges = [];
    const seenEdgeKeys = new Set();
    if (graphData.edges) {
      for (const edge of graphData.edges) {
        const edgeKey = `${edge.source}->${edge.target}->${edge.label}`;
        if (!seenEdgeKeys.has(edgeKey)) {
          uniqueEdges.push(edge);
          seenEdgeKeys.add(edgeKey);
        }
      }
    }

    uniqueEdges.forEach((edge) => {
      const srcExists = graphData.nodes.some((n) => n.id === edge.source);
      const tgtExists = graphData.nodes.some((n) => n.id === edge.target);
      if (srcExists && tgtExists) {
        dagreGraph.setEdge(edge.source, edge.target);
      }
    });

    dagre.layout(dagreGraph);

    const initialNodes = graphData.nodes.map((node) => {
      const pos = dagreGraph.node(node.id);
      if (!pos) {
          return {
              id: node.id,
              type: node.type,
              position: { x: Math.random() * 400, y: Math.random() * 400 }, // Fallback position
              data: { label: node.id },
          };
      }
      return {
        id: node.id,
        type: node.type,
        position: {
          x: pos.x - pos.width / 2,
          y: pos.y - pos.height / 2,
        },
        data: { label: node.id },
      };
    });

    const initialEdges = uniqueEdges
      .filter(edge => 
        initialNodes.some(n => n.id === edge.source) && 
        initialNodes.some(n => n.id === edge.target)
      )
      .map((edge, i) => {
        const edgeLabel = edge.properties?.trust_score
          ? `${edge.label} (${edge.properties.trust_score})`
          : edge.label;
        return {
          id: `e-${edge.source}-${edge.target}-${i}`,
          source: edge.source,
          target: edge.target,
          label: edgeLabel,
          type: "smoothstep",
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed },
          style: {
            stroke:
              edge.label === "ANALYZES"
                ? "#f59e0b"
                : edge.label === "CITES"
                ? "#10b981"
                : "#6b7280",
            strokeWidth: 2,
          },
          labelStyle: { fill: "#fff", fontWeight: 600, fontSize: 12 },
          labelBgStyle: { fill: "rgba(0,0,0,0.8)" },
        };
    });

    return { nodes: initialNodes, edges: initialEdges };
  }, [graphData]);

  // Handle node clicks to redirect to profiles
  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    if (node.type === 'AUTHOR' && node.data?.label) {
      // Assuming the label is the handle, e.g., "@username"
      const handle = node.data.label.startsWith('@') ? node.data.label.substring(1) : node.data.label;
      const url = `https://x.com/${handle}`;
      // Open the URL in a new tab for security and better user experience
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      console.log("Node clicked:", node);
    }
  };

  if (!graphData || !graphData.nodes || graphData.nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="text-center">
          <BrainCircuit size={48} className="mx-auto mb-4 opacity-50" />
          <p>No graph data available for this cycle</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: "100%", width: "100%" }} className="bg-gray-900 rounded-lg">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        fitView
        defaultEdgeOptions={{
          type: "smoothstep",
          markerEnd: { type: MarkerType.ArrowClosed },
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#374151" gap={20} size={1} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={(node) => {
            switch (node.type) {
              case "AUTHOR":
                return "#3b82f6";
              case "EVIDENCE":
                return "#10b981";
              case "MEDIA":
                return "#8b5cf6";
              case "ANALYSIS":
                return "#f59e0b";
              default:
                return "#6b7280";
            }
          }}
          className="!bg-gray-800 !border-gray-600"
        />
      </ReactFlow>
    </div>
  );
}

