import React from "react";
import {
  Brain,
  BookOpen,
  ShieldCheck,
  UserCheck,
  Stethoscope,
  Activity,
  Heart,
  Cpu,
  Database,
  ArrowRight,
  Sparkles,
  Layers,
  HeartPulse
} from "lucide-react";

function HealthcareIntelligenceVisual() {
  const statusCards = [
    {
      id: 1,
      title: "7 AI AGENTS ACTIVE",
      sub: "LangGraph Multi-Agent Engine",
      icon: <Brain size={16} style={{ color: "#2dd4bf" }} />,
      pulseColor: "#10b981"
    },
    {
      id: 2,
      title: "RAG KNOWLEDGE GROUNDED",
      sub: "FAISS ICMR & WHO Vector Store",
      icon: <BookOpen size={16} style={{ color: "#38bdf8" }} />,
      pulseColor: "#38bdf8"
    },
    {
      id: 3,
      title: "CLINICAL SAFETY ACTIVE",
      sub: "Differential Capping & Triage",
      icon: <ShieldCheck size={16} style={{ color: "#10b981" }} />,
      pulseColor: "#2dd4bf"
    },
    {
      id: 4,
      title: "PATIENT MEMORY CONNECTED",
      sub: "Longitudinal Clinical Context",
      icon: <UserCheck size={16} style={{ color: "#818cf8" }} />,
      pulseColor: "#818cf8"
    }
  ];

  const workflowNodes = [
    { name: "Patient Context", icon: <UserCheck size={12} />, color: "#2dd4bf" },
    { name: "AI Reasoning", icon: <Brain size={12} />, color: "#38bdf8" },
    { name: "RAG Evidence", icon: <BookOpen size={12} />, color: "#818cf8" },
    { name: "Clinical Risk", icon: <Activity size={12} />, color: "#f59e0b" },
    { name: "Personalized Guidance", icon: <HeartPulse size={12} />, color: "#10b981" }
  ];

  return (
    <aside className="intelligence-visual-sidebar">
      {/* 1. TITLE & SUBTITLE HEADER */}
      <div className="visual-header-block">
        <div className="visual-badge">
          <Sparkles size={13} />
          <span>SAHAYAKAI INTELLIGENCE LAYER</span>
        </div>
        <h2 className="visual-main-title">Your Health. Our Intelligence.</h2>
        <p className="visual-subtext">
          SahayakAI brings together Multi-Agent AI, verified medical knowledge, and patient memory to deliver explainable healthcare guidance.
        </p>
      </div>

      {/* 2. MAIN HEALTHCARE AI ILLUSTRATION STAGE */}
      <div className="visual-illustration-stage">
        {/* Background EKG Pulse Line Canvas */}
        <svg className="stage-ekg-svg" viewBox="0 0 400 100" preserveAspectRatio="none">
          <path
            d="M0,50 L80,50 L95,15 L110,85 L125,30 L140,70 L155,50 L240,50 L255,10 L270,90 L285,35 L300,65 L315,50 L400,50"
            fill="none"
            stroke="url(#stageEkgGrad)"
            strokeWidth="2"
          />
          <defs>
            <linearGradient id="stageEkgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>

        {/* Central Vector Medical Graphic */}
        <div className="medical-vector-center">
          <svg viewBox="0 0 280 200" className="center-vector-graphic">
            {/* Tech Mesh Circles */}
            <circle cx="140" cy="100" r="75" fill="none" stroke="rgba(45, 212, 191, 0.15)" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="140" cy="100" r="50" fill="none" stroke="rgba(56, 189, 248, 0.25)" strokeWidth="1" />

            {/* Glowing AI Core Node */}
            <circle cx="140" cy="100" r="26" fill="url(#aiCoreGrad)" filter="drop-shadow(0 0 16px rgba(45, 212, 191, 0.7))" />
            <text x="140" y="105" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">AI</text>

            {/* Outer Connecting Satellite Circles representing Doctor, Patient, RAG & Safety */}
            {/* Top Left: Patient */}
            <line x1="140" y1="100" x2="50" y2="45" stroke="#2dd4bf" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="50" cy="45" r="16" fill="#041d24" stroke="#2dd4bf" strokeWidth="2" />
            <text x="50" y="49" textAnchor="middle" fill="#2dd4bf" fontSize="10">👤</text>
            <text x="50" y="70" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="600">Patient</text>

            {/* Top Right: RAG Knowledge */}
            <line x1="140" y1="100" x2="230" y2="45" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="230" cy="45" r="16" fill="#041d24" stroke="#38bdf8" strokeWidth="2" />
            <text x="230" y="49" textAnchor="middle" fill="#38bdf8" fontSize="10">📖</text>
            <text x="230" y="70" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="600">FAISS RAG</text>

            {/* Bottom Left: Clinical Safety */}
            <line x1="140" y1="100" x2="50" y2="155" stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="50" cy="155" r="16" fill="#041d24" stroke="#10b981" strokeWidth="2" />
            <text x="50" y="159" textAnchor="middle" fill="#10b981" fontSize="10">🛡️</text>
            <text x="50" y="180" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="600">Safety</text>

            {/* Bottom Right: Care Guidance */}
            <line x1="140" y1="100" x2="230" y2="155" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="230" cy="155" r="16" fill="#041d24" stroke="#f59e0b" strokeWidth="2" />
            <text x="230" y="159" textAnchor="middle" fill="#f59e0b" fontSize="10">💚</text>
            <text x="230" y="180" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="600">Guidance</text>

            <defs>
              <linearGradient id="aiCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0d9488" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* 3. 4 FLOATING GLASSMORPHISM STATUS CARDS */}
        <div className="floating-cards-grid">
          {statusCards.map((card) => (
            <div key={card.id} className="floating-status-card">
              <div className="status-card-icon">{card.icon}</div>
              <div className="status-card-text">
                <div className="title-row">
                  <span className="card-pulse-dot" style={{ backgroundColor: card.pulseColor, boxShadow: `0 0 6px ${card.pulseColor}` }}></span>
                  <h4>{card.title}</h4>
                </div>
                <p>{card.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. MINI AI WORKFLOW VISUAL */}
      <div className="mini-workflow-card">
        <div className="mini-workflow-header">
          <Layers size={13} style={{ color: "#2dd4bf" }} />
          <span>MULTI-AGENT RAG ARCHITECTURE</span>
        </div>

        <div className="mini-workflow-nodes">
          {workflowNodes.map((node, idx) => (
            <React.Fragment key={idx}>
              <div className="mini-node" style={{ borderColor: node.color }}>
                <span className="mini-node-icon" style={{ color: node.color }}>{node.icon}</span>
                <span className="mini-node-name">{node.name}</span>
              </div>
              {idx < workflowNodes.length - 1 && (
                <div className="mini-flow-connector">
                  <ArrowRight size={12} style={{ color: "#2dd4bf" }} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default HealthcareIntelligenceVisual;
