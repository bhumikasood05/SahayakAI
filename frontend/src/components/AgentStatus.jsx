import React from "react";
import {
  User,
  Brain,
  BookOpen,
  AlertTriangle,
  HeartPulse,
  Pill,
  MessageSquare,
  FileCheck,
  CheckCircle2,
  Loader2
} from "lucide-react";

function AgentStatus({ currentStep = 7, isAnalyzing = true }) {
  const agents = [
    { id: 1, name: "Patient Input", icon: <User size={18} />, desc: "Clinical Survey Normalization" },
    { id: 2, name: "Diagnosis Agent", icon: <Brain size={18} />, desc: "Differential Condition Mapping" },
    { id: 3, name: "RAG Retrieval", icon: <BookOpen size={18} />, desc: "FAISS ICMR/WHO Guidelines" },
    { id: 4, name: "Risk Agent", icon: <AlertTriangle size={18} />, desc: "Clinical Risk Calibration" },
    { id: 5, name: "Treatment Agent", icon: <HeartPulse size={18} />, desc: "Supportive Care Guidance" },
    { id: 6, name: "Drug Safety Agent", icon: <Pill size={18} />, desc: "Medication Interaction Check" },
    { id: 7, name: "Patient Explanation", icon: <MessageSquare size={18} />, desc: "Elderly-Friendly Translation" },
  ];

  return (
    <div className="agent-workflow-card">
      <div className="workflow-title">
        <h3>
          <Loader2 className="spin" size={18} style={{ color: "var(--primary-teal)" }} />
          <span>Multi-Agent LangGraph Execution Workflow</span>
        </h3>
        <span style={{ fontSize: "12px", background: "var(--primary-teal-bg)", color: "var(--primary-teal)", padding: "4px 10px", borderRadius: "12px", fontWeight: "700" }}>
          Live Pipeline
        </span>
      </div>

      <div className="agents-grid">
        {agents.map((agent, index) => {
          const isDone = isAnalyzing ? index < 4 : true;
          const isCurrent = isAnalyzing && index === 4;

          return (
            <div
              key={agent.id}
              className={`agent-node ${isCurrent ? "processing" : isDone ? "completed" : ""}`}
            >
              <div className="agent-node-header">
                <div className="agent-node-icon">{agent.icon}</div>
                {isDone ? (
                  <CheckCircle2 size={16} style={{ color: "#059669" }} />
                ) : isCurrent ? (
                  <div className="pulse-dot"></div>
                ) : (
                  <span style={{ fontSize: "11px", color: "var(--slate-400)" }}>#{agent.id}</span>
                )}
              </div>

              <div className="agent-node-name">{agent.name}</div>
              <div className="agent-node-desc">{agent.desc}</div>

              <div className="agent-node-status">
                {isDone ? "Completed" : isCurrent ? "Processing..." : "Waiting"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AgentStatus;