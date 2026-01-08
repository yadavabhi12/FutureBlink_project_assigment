import { useEffect, useCallback, useState } from "react";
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

/* ================= INPUT NODE ================= */
const InputNode = ({ data }) => {
  return (
    <div className="node-box">
      <Handle type="source" position={Position.Bottom} />

      <h3>📝 Input Prompt</h3>

      <textarea
        value={data.prompt}
        onChange={(e) => data.setPrompt(e.target.value)}
        placeholder="Type your prompt..."
        rows={4}
      />

      <button onClick={data.onRun} disabled={data.loading}>
        {data.loading ? "⏳ Running..." : "🚀 Run AI"}
      </button>

      {!data.connected && (
        <p className="warning">⚠️ Connect to output node</p>
      )}
    </div>
  );
};

/* ================= OUTPUT NODE ================= */
const OutputNode = ({ data }) => {
  return (
    <div className="node-box">
      <Handle type="target" position={Position.Top} />

      <h3>🤖 AI Response</h3>

      <div className="response-box">
        {data.loading
          ? "Generating response..."
          : data.response || "Response will appear here"}
      </div>

      <button onClick={data.onSave} disabled={!data.response}>
        💾 Save
      </button>
    </div>
  );
};

/* ================= MAIN FLOW ================= */
const FlowComponent = () => {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  /* ---------- INIT ---------- */
  useEffect(() => {
    setNodes([
      {
        id: "1",
        type: "inputNode",
        position: { x: 100, y: 100 },
        data: {
          prompt,
          setPrompt,
          onRun: runAI,
          loading,
          connected,
        },
      },
      {
        id: "2",
        type: "outputNode",
        position: { x: 100, y: 350 },
        data: {
          response,
          loading,
          onSave: saveToDB,
        },
      },
    ]);
  }, [prompt, response, loading, connected]);

  const nodeTypes = {
    inputNode: InputNode,
    outputNode: OutputNode,
  };

  /* ---------- EDGE CONNECT ---------- */
  const onConnect = useCallback((params) => {
    setEdges((eds) =>
      addEdge(
        {
          ...params,
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed },
        },
        eds
      )
    );
    setConnected(true);
  }, []);

  /* ---------- RUN AI ---------- */
  async function runAI() {
    if (!connected) {
      alert("Please connect Input → Output");
      return;
    }

    if (!prompt.trim()) {
      alert("Please enter a prompt");
      return;
    }

    setLoading(true);
    setResponse("");

    try {
      const res = await axios.post("http://localhost:5000/response", {
        prompt,
      });

      // 🔥 IMPORTANT FIX HERE
      const aiText =
        typeof res.data.response === "string"
          ? res.data.response
          : res.data.response[0]?.text;

      setResponse(aiText || "No response");
    } catch (err) {
      alert("AI error");
    } finally {
      setLoading(false);
    }
  }

  /* ---------- SAVE ---------- */
  async function saveToDB() {
    try {
      await axios.post("http://localhost:5000/api/ask-ai", {
        prompt,
        response,
      });
      alert("Saved ✅");
    } catch {
      alert("Save failed ❌");
    }
  }

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onConnect={onConnect}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};

/* ================= APP ================= */
export default function App() {
  return (
    <ReactFlowProvider>
      <FlowComponent />
    </ReactFlowProvider>
  );
}



// import { useEffect, useCallback, useState } from "react";
// import axios from "axios";
// import {
//   ReactFlow,
//   Background,
//   Controls,
//   MarkerType,
//   ReactFlowProvider,
//   useNodesState,
//   useEdgesState,
//   addEdge,
//   Handle,
//   Position,
// } from "@xyflow/react";
// import "@xyflow/react/dist/style.css";
// import "./App.css";

// /* ================= INPUT NODE ================= */
// const InputNode = ({ data }) => {
//   return (
//     <div className="node-box">
//       {/* SOURCE HANDLE */}
//       <Handle type="source" position={Position.Bottom} />

//       <h3>📝 Input Prompt</h3>

//       <textarea
//         value={data.prompt}
//         onChange={(e) => data.setPrompt(e.target.value)}
//         placeholder="Type your prompt..."
//         rows={4}
//       />

//       <button onClick={data.onRun} disabled={data.loading}>
//         {data.loading ? "⏳ Running..." : "🚀 Run AI"}
//       </button>

//       {!data.connected && (
//         <p className="warning">⚠️ Connect to output node</p>
//       )}
//     </div>
//   );
// };

// /* ================= OUTPUT NODE ================= */
// const OutputNode = ({ data }) => {
//   return (
//     <div className="node-box">
//       {/* TARGET HANDLE */}
//       <Handle type="target" position={Position.Top} />

//       <h3>🤖 AI Response</h3>

//       <div className="response-box">
//         {data.loading
//           ? "Generating response..."
//           : data.response || "Response will appear here"}
//       </div>

//       <button onClick={data.onSave} disabled={!data.response}>
//         💾 Save
//       </button>
//     </div>
//   );
// };

// /* ================= MAIN FLOW ================= */
// const FlowComponent = () => {
//   const [prompt, setPrompt] = useState("");
//   const [response, setResponse] = useState("");
//   const [connected, setConnected] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [nodes, setNodes, onNodesChange] = useNodesState([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState([]);

//   /* ---------- INIT ---------- */
//   useEffect(() => {
//     setNodes([
//       {
//         id: "1",
//         type: "inputNode",
//         position: { x: 100, y: 100 },
//         data: {
//           prompt,
//           setPrompt,
//           onRun: runAI,
//           loading,
//           connected,
//         },
//       },
//       {
//         id: "2",
//         type: "outputNode",
//         position: { x: 100, y: 350 },
//         data: {
//           response,
//           loading,
//           onSave: saveToDB,
//         },
//       },
//     ]);
//   }, [prompt, response, loading, connected]);

//   const nodeTypes = {
//     inputNode: InputNode,
//     outputNode: OutputNode,
//   };

//   /* ---------- EDGE CONNECT ---------- */
//   const onConnect = useCallback((params) => {
//     setEdges((eds) =>
//       addEdge(
//         {
//           ...params,
//           animated: true,
//           markerEnd: { type: MarkerType.ArrowClosed },
//         },
//         eds
//       )
//     );
//     setConnected(true);
//   }, []);

//   /* ---------- RUN AI ---------- */
//   async function runAI() {
//     if (!connected) {
//       alert("Please connect Input → Output");
//       return;
//     }

//     if (!prompt.trim()) {
//       alert("Please enter a prompt");
//       return;
//     }

//     setLoading(true);
//     setResponse("");

//     try {
//       const res = await axios.post("http://localhost:5000/response", {
//         prompt,
//       });
//       setResponse(res.data.response);
//     } catch {
//       alert("AI error");
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ---------- SAVE ---------- */
//   async function saveToDB() {
//     try {
//       await axios.post("http://localhost:5000/api/ask-ai", {
//         prompt,
//         response,
//       });
//       alert("Saved ✅");
//     } catch {
//       alert("Save failed ❌");
//     }
//   }

//   return (
//     <div style={{ width: "100vw", height: "100vh" }}>
//       <ReactFlow
//         nodes={nodes}
//         edges={edges}
//         nodeTypes={nodeTypes}
//         onConnect={onConnect}
//         onNodesChange={onNodesChange}
//         onEdgesChange={onEdgesChange}
//         fitView
//       >
//         <Background />
//         <Controls />
//       </ReactFlow>
//     </div>
//   );
// };

// /* ================= APP ================= */
// export default function App() {
//   return (
//     <ReactFlowProvider>
//       <FlowComponent />
//     </ReactFlowProvider>
//   );
// }








