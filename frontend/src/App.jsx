import { useEffect, useCallback, useRef } from "react";
import axios from "axios";
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./App.css";

/* ══════════════════════════════════════════
   INPUT NODE
══════════════════════════════════════════ */
const InputNode = ({ data }) => {
  return (
    <div className="node-outer">
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ bottom: -6 }}
      />

      <div className="node-card">
        {/* Header */}
        <div className="node-header">
          <div className="node-icon cyan">⚡</div>
          <span className="node-title cyan">Prompt Input</span>
          <span className={`node-badge ${data.connected ? "ready" : "idle"}`}>
            {data.connected ? "LINKED" : "UNLINKED"}
          </span>
        </div>

        <div className="node-divider" />

        {/* Textarea */}
        <div className="prompt-area">
          <div className="prompt-label">// Enter your query</div>
          <textarea
            className="prompt-input"
            defaultValue={data.promptRef.current}
            onChange={(e) => {
              data.promptRef.current = e.target.value;
            }}
            placeholder="Describe what you want the AI to do..."
            rows={4}
          />
        </div>

        {/* Run Button */}
        <button
          className={`btn-run ${data.loading ? "loading" : ""}`}
          onClick={data.onRun}
          disabled={data.loading}
        >
          {data.loading ? (
            <>
              <span className="typing-dots">
                <span /><span /><span />
              </span>
              PROCESSING
            </>
          ) : (
            <>▶ EXECUTE AI</>
          )}
        </button>

        {/* Warning */}
        {!data.connected && (
          <div className="node-warning">
            ⚠ Connect to Output node to enable execution
          </div>
        )}
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════
   OUTPUT NODE
══════════════════════════════════════════ */
const OutputNode = ({ data }) => {
  const hasContent = !data.loading && !!data.response;

  return (
    <div className="node-outer">
      <Handle
        type="target"
        position={Position.Top}
        style={{ top: -6 }}
      />

      <div className="node-card">
        {/* Header */}
        <div className="node-header">
          <div className="node-icon purple">🤖</div>
          <span className="node-title purple">AI Response</span>
          <span className={`node-badge ${data.loading ? "active" : hasContent ? "ready" : "idle"}`}>
            {data.loading ? "LIVE" : hasContent ? "DONE" : "AWAIT"}
          </span>
        </div>

        <div className="node-divider" />

        {/* Response */}
        <div className="response-wrap">
          <div className="prompt-label">// Model output</div>
          <div
            className={`response-output ${hasContent ? "has-content" : ""} ${data.loading ? "loading-state" : ""}`}
          >
            {data.loading ? (
              <>
                <div className="typing-dots">
                  <span /><span /><span />
                </div>
                GENERATING RESPONSE
              </>
            ) : data.response ? (
              data.response
            ) : (
              <div className="empty-hint">
                ◈ AWAITING INPUT
              </div>
            )}
          </div>
        </div>

        {/* Save Button */}
        <button
          className="btn-save"
          onClick={data.onSave}
          disabled={!data.response}
        >
          ◈ SAVE TO DATABASE
        </button>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════
   STABLE NODE TYPES (outside component)
══════════════════════════════════════════ */
const nodeTypes = {
  inputNode: InputNode,
  outputNode: OutputNode,
};

/* ══════════════════════════════════════════
   MAIN FLOW
══════════════════════════════════════════ */
const FlowComponent = () => {
  const promptRef    = useRef("");
  const responseRef  = useRef("");
  const connectedRef = useRef(false);
  const loadingRef   = useRef(false);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  /* ── Surgical node-data patch ── */
  const patchNode = useCallback((id, patch) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...patch } } : n
      )
    );
  }, []);

  /* ── Run AI ── */
  const runAI = useCallback(async () => {
    if (!connectedRef.current) {
      alert("⚡ Please connect the Input node to the Output node first.");
      return;
    }
    if (!promptRef.current.trim()) {
      alert("⚡ Please enter a prompt before executing.");
      return;
    }

    loadingRef.current  = true;
    responseRef.current = "";
    patchNode("1", { loading: true });
    patchNode("2", { loading: true, response: "" });

    try {
      const res = await axios.post(
        "https://futureblink-project-assigment.onrender.com/response",
        { prompt: promptRef.current }
      );

      const aiText =
        typeof res.data.response === "string"
          ? res.data.response
          : res.data.response?.[0]?.text;

      responseRef.current = aiText || "No response received.";
      patchNode("2", { response: responseRef.current });
    } catch {
      alert("❌ AI request failed. Check your connection.");
    } finally {
      loadingRef.current = false;
      patchNode("1", { loading: false });
      patchNode("2", { loading: false });
    }
  }, [patchNode]);

  /* ── Save ── */
  const saveToDB = useCallback(async () => {
    try {
      await axios.post(
        "https://futureblink-project-assigment.onrender.com/api/ask-ai",
        { prompt: promptRef.current, response: responseRef.current }
      );
      alert("✅ Saved to database successfully.");
    } catch {
      alert("❌ Save failed. Please try again.");
    }
  }, []);

  /* ── Init nodes (once) ── */
  useEffect(() => {
    setNodes([
      {
        id: "1",
        type: "inputNode",
        position: { x: 120, y: 100 },
        data: {
          promptRef,
          onRun: runAI,
          loading: false,
          connected: false,
        },
      },
      {
        id: "2",
        type: "outputNode",
        position: { x: 120, y: 400 },
        data: {
          response: "",
          loading: false,
          onSave: saveToDB,
        },
      },
    ]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Connect edge ── */
  const onConnect = useCallback(
    (params) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed },
            style: { stroke: "var(--cyan)", strokeWidth: 2 },
          },
          eds
        )
      );
      connectedRef.current = true;
      patchNode("1", { connected: true });
    },
    [patchNode]
  );

  return (
    <>
      {/* Floating header */}
      <div className="app-header">
        <div className="header-dot" />
        <div className="header-logo">NeuralFlow</div>
        <div className="header-status">AI Prompt Studio v2.0</div>
       
      </div>

      {/* Canvas */}
      <div style={{ width: "100vw", height: "100vh", paddingTop: 56 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onConnect={onConnect}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          fitViewOptions={{ padding: 0.35 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            color="rgba(0,245,255,0.07)"
            gap={28}
            size={1}
          />
          <Controls />
        </ReactFlow>
      </div>

      {/* Bottom hint */}
      <div className="hint-overlay">
        Drag from <kbd>◉</kbd> handle to connect nodes · Then hit <kbd>EXECUTE</kbd>
      </div>
    </>
  );
};

/* ══════════════════════════════════════════
   APP ROOT
══════════════════════════════════════════ */
export default function App() {
  return (
    <ReactFlowProvider>
      <FlowComponent />
    </ReactFlowProvider>
  );
}
