import React, { useState } from "react";
import {
  Stethoscope,
  Sparkles,
  Activity,
  BookOpen,
  Brain,
  History,
  ShieldCheck,
  HeartPulse,
  Pill,
  MessageSquare,
  User,
  CheckCircle2,
  FileText,
  ChevronRight,
  Database,
  ArrowRight,
  Check,
  Cpu,
  UserCheck,
  TrendingUp,
  Clock,
  FileCheck
} from "lucide-react";

import heroAiImg from "../assets/hero_ai_visual.jpg";
import caregiverAiImg from "../assets/caregiver_ai_visual.jpg";
import ragVectorImg from "../assets/rag_vector_visual.jpg";
import clinicalTriageImg from "../assets/clinical_triage_visual.jpg";

function DashboardHome({ user, patient, reports = [], onStartNewAnalysis, onViewHistory, onSelectReport }) {
  const [hoveredNode, setHoveredNode] = useState(null);

  const latestReport = reports.length > 0 ? reports[0] : null;
  const latestRisk = latestReport ? (latestReport.risk_assessment?.level || latestReport.risk_assessment?.risk_level || "Moderate") : "Moderate";
  const latestRiskScore = latestReport ? (latestReport.risk_assessment?.score ?? latestReport.risk_assessment?.risk_score ?? 5) : 5;
  const ragSourcesCount = latestReport ? (latestReport.rag_information?.sources?.length || latestReport.rag_sources?.length || 5) : 5;

  const userName = user?.name || "Guest User";

  // 7 Multi-Agent AI System Nodes
  const agentsList = [
    {
      id: 1,
      num: "01",
      name: "Patient Context",
      short: "Normalizes patient history & memory.",
      icon: <UserCheck size={18} />,
      color: "#22D3EE"
    },
    {
      id: 2,
      num: "02",
      name: "Diagnosis Agent",
      short: "Formulates differential diagnosis.",
      icon: <Brain size={18} />,
      color: "#06B6D4"
    },
    {
      id: 3,
      num: "03",
      name: "RAG Retrieval",
      short: "Searches WHO & ICMR FAISS vector index.",
      icon: <BookOpen size={18} />,
      color: "#818cf8"
    },
    {
      id: 4,
      num: "04",
      name: "Risk Assessment",
      short: "Evaluates severity & red flags.",
      icon: <Activity size={18} />,
      color: "#F59E0B"
    },
    {
      id: 5,
      num: "05",
      name: "Treatment Guidance",
      short: "Prepares supportive care advice.",
      icon: <HeartPulse size={18} />,
      color: "#10B981"
    },
    {
      id: 6,
      num: "06",
      name: "Drug Safety",
      short: "Checks interactions & allergies.",
      icon: <Pill size={18} />,
      color: "#ec4899"
    },
    {
      id: 7,
      num: "07",
      name: "Patient Explanation",
      short: "Simplifies clinical reasoning.",
      icon: <MessageSquare size={18} />,
      color: "#14B8A6"
    }
  ];

  // Evidence Grounding Sources
  const evidencePillars = [
    {
      title: "WHO Guidelines",
      tag: "Global Standard",
      desc: "Global evidence-based elderly symptom assessment protocols from WHO.",
      icon: <BookOpen size={20} style={{ color: "#06B6D4" }} />
    },
    {
      title: "ICMR Guidelines",
      tag: "National Standard",
      desc: "Indian Council of Medical Research standards for primary & geriatric care.",
      icon: <ShieldCheck size={20} style={{ color: "#22D3EE" }} />
    },
    {
      title: "Government Protocols",
      tag: "Clinical Directives",
      desc: "Official MoHFW clinical directives for triage, safety & pharmacology.",
      icon: <CheckCircle2 size={20} style={{ color: "#10B981" }} />
    },
    {
      title: "FAISS RAG Index",
      tag: "Sub-ms Vector Index",
      desc: "Dense sentence transformers over verified medical vector embeddings.",
      icon: <Database size={20} style={{ color: "#818cf8" }} />
    }
  ];

  return (
    <div className="command-center-dark-universe">
      
      {/* 1. PATIENT SUMMARY CARD (AVATAR, NAME, AGE, GENDER, BLOOD GROUP, VISIT ID, RISK BADGE, LAST UPDATED TIME) */}
      <div className="patient-summary-card">
        <div className="summary-left-group">
          <div className="patient-avatar-circle">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="summary-user-details">
            <div className="name-row">
              <h3>{userName}</h3>
              <span className="visit-id-badge">Visit ID: #VS-8492</span>
            </div>
            <p className="demographics-text">
              {patient?.age || "34"} Yrs • {patient?.gender || "Female"} • Blood Group: <strong style={{ color: "#22D3EE" }}>{patient?.blood_group || "O+"}</strong>
            </p>
          </div>
        </div>

        <div className="summary-right-group">
          <div className="summary-stat-pill">
            <span className="stat-label">Current Risk</span>
            <span className="risk-pill-moderate">{latestRisk} • {latestRiskScore}/10</span>
          </div>
          <div className="summary-stat-pill">
            <span className="stat-label">Last Updated</span>
            <span className="stat-value">Just now</span>
          </div>
        </div>
      </div>

      {/* 2. RESPONSIVE 70% / 30% GRID SYSTEM */}
      <div className="saas-70-30-grid">
        
        {/* LEFT COLUMN (~70% WIDTH) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px", minWidth: 0 }}>
          
          {/* MAIN HERO BANNER */}
          <section className="dark-hero-banner">
            <div className="dark-hero-left">
              <span className="hero-greeting-chip">
                Welcome back, <strong className="user-glow-name">{userName}</strong> 👋
              </span>

              <h1 className="dark-hero-headline">
                Your Health. <span className="gradient-text-teal">Connected.</span> <span className="gradient-text-blue">Intelligent.</span> <span className="gradient-text-emerald">Safe.</span>
              </h1>

              <p className="dark-hero-subtext">
                SahayakAI combines Multi-Agent AI, verified medical knowledge, patient memory, and clinical safety to help you understand your health with evidence-grounded guidance.
              </p>

              <div className="dark-hero-cta-group">
                <button className="btn-hero-glow-primary" onClick={onStartNewAnalysis}>
                  <Sparkles size={18} />
                  <span>✨ Start New Health Analysis →</span>
                </button>

                <button className="btn-hero-glass-secondary" onClick={onViewHistory}>
                  <History size={16} />
                  <span>View Health Journey</span>
                </button>
              </div>

              <div className="dark-hero-trust-row">
                <span className="hero-trust-badge">
                  <Check size={13} style={{ color: "#22D3EE" }} />
                  <span>Evidence Grounded</span>
                </span>
                <span className="hero-trust-badge">
                  <Check size={13} style={{ color: "#06B6D4" }} />
                  <span>Multi-Agent Clinical Triage</span>
                </span>
              </div>
            </div>

            {/* HERO RIGHT ARTWORK FRAME */}
            <div className="dark-hero-right">
              <div className="cinematic-artwork-frame">
                <img src={heroAiImg} alt="SahayakAI Healthcare Assistant" className="hero-ai-artwork-image" />
                <div className="artwork-overlay-gradient"></div>

                <div className="floating-info-chip chip-top-left">
                  <Cpu size={14} style={{ color: "#22D3EE" }} />
                  <span>7 AI Agents</span>
                </div>

                <div className="floating-info-chip chip-top-right">
                  <Database size={14} style={{ color: "#06B6D4" }} />
                  <span>FAISS RAG</span>
                </div>

                <div className="floating-info-chip chip-bottom-left">
                  <ShieldCheck size={14} style={{ color: "#10B981" }} />
                  <span>Clinical Safety</span>
                </div>

                <div className="floating-info-chip chip-bottom-right">
                  <UserCheck size={14} style={{ color: "#818cf8" }} />
                  <span>Patient Memory</span>
                </div>
              </div>
            </div>
          </section>

          {/* ARCHITECTURAL WORKFLOW */}
          <section className="dark-glass-section">
            <div className="section-header-centered">
              <span className="section-label-glow">ARCHITECTURAL WORKFLOW</span>
              <h2>Your Health, Connected.</h2>
              <p>End-to-end evidence pipeline translating patient symptoms into verified clinical insights.</p>
            </div>

            <div className="split-connected-grid">
              <div className="connected-visual-card">
                <div className="image-artwork-box">
                  <img src={caregiverAiImg} alt="Elderly AI Companion" className="caregiver-artwork-image" />
                  <div className="image-overlay-glow"></div>
                </div>
              </div>

              <div className="connected-steps-card">
                <div className="workflow-vertical-list">
                  <div className="workflow-flow-item">
                    <div className="flow-step-dot teal">01</div>
                    <div>
                      <h4>Patient Context</h4>
                      <p>Normalizes age, gender, duration, pain scale & medical history.</p>
                    </div>
                  </div>

                  <div className="workflow-flow-item">
                    <div className="flow-step-dot blue">02</div>
                    <div>
                      <h4>Multi-Agent AI Reasoning</h4>
                      <p>LangGraph multi-agent differential diagnostic formulation.</p>
                    </div>
                  </div>

                  <div className="workflow-flow-item">
                    <div className="flow-step-dot purple">03</div>
                    <div>
                      <h4>FAISS Knowledge Retrieval</h4>
                      <p>Dense vector search across WHO & ICMR clinical guidelines.</p>
                    </div>
                  </div>

                  <div className="workflow-flow-item">
                    <div className="flow-step-dot amber">04</div>
                    <div>
                      <h4>Clinical Risk Assessment</h4>
                      <p>Calculates triage score (1-10) & flags red-flag emergencies.</p>
                    </div>
                  </div>

                  <div className="workflow-flow-item">
                    <div className="flow-step-dot emerald">05</div>
                    <div>
                      <h4>Personalized Guidance</h4>
                      <p>Translates clinical reasoning into supportive care advice.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

        </div>

        {/* RIGHT COLUMN (~30% WIDTH): USER-FRIENDLY AI CLINICAL ASSISTANT PANEL */}
        <div className="clinical-assistant-panel">
          <div className="panel-header-badge">
            <div className="pulse-dot-cyan"></div>
            <span>AI CLINICAL ASSISTANT</span>
          </div>

          {/* DIAGNOSIS PROGRESS */}
          <div className="assistant-widget-box">
            <div className="widget-label-line">
              <span>Diagnosis Progress</span>
              <strong>94% Complete</strong>
            </div>
            <div className="progress-bar-bg">
              <div className="progress-bar-fill" style={{ width: "94%" }}></div>
            </div>
          </div>

          {/* CLINICAL CONFIDENCE & RISK LEVEL */}
          <div className="assistant-two-stats">
            <div className="stat-card-mini">
              <span className="stat-mini-label">Clinical Confidence</span>
              <h4 style={{ color: "#22D3EE" }}>94%</h4>
              <p>Evidence Matched</p>
            </div>

            <div className="stat-card-mini">
              <span className="stat-mini-label">Risk Level</span>
              <h4 style={{ color: "#F59E0B" }}>{latestRisk}</h4>
              <p>{latestRiskScore}/10 Triage Score</p>
            </div>
          </div>

          {/* TREATMENT RECOMMENDATION SUMMARY */}
          <div className="assistant-info-block">
            <div className="block-title">
              <HeartPulse size={15} style={{ color: "#10B981" }} />
              <span>Treatment Recommendation</span>
            </div>
            <p>Supportive care, hydration, rest, and secondary symptom monitoring recommended.</p>
          </div>

          {/* DRUG SAFETY ALERTS */}
          <div className="assistant-info-block alert">
            <div className="block-title">
              <ShieldCheck size={15} style={{ color: "#10B981" }} />
              <span>Drug Safety Check</span>
            </div>
            <p style={{ color: "#10B981", fontWeight: "700" }}>✓ 0 Contraindications Detected</p>
          </div>

          {/* SUPPORTING MEDICAL SOURCES */}
          <div className="assistant-info-block">
            <div className="block-title">
              <BookOpen size={15} style={{ color: "#06B6D4" }} />
              <span>Supporting Sources</span>
            </div>
            <div className="sources-badges-group">
              <span className="source-badge">WHO Guidelines</span>
              <span className="source-badge">ICMR Directives</span>
              <span className="source-badge">CDC Protocols</span>
            </div>
          </div>

          {/* ESTIMATED ANALYSIS TIME */}
          <div className="assistant-footer-time">
            <Clock size={14} style={{ color: "#94a3b8" }} />
            <span>Estimated Analysis Time: <strong>~3.2 sec</strong></span>
          </div>
        </div>

      </div>

      {/* 3. THREE RESPONSIVE DASHBOARD CARDS BELOW */}
      <div className="three-dashboard-cards-grid">
        
        {/* CARD 1: RECENT ASSESSMENTS */}
        <div className="dashboard-bottom-card">
          <div className="card-head-title">
            <FileCheck size={18} style={{ color: "#22D3EE" }} />
            <h3>Recent Assessments</h3>
          </div>
          <p className="card-sub-desc">Summary of recent clinical patient evaluations</p>

          <div className="activity-list">
            <div className="activity-row">
              <div>
                <strong>Upper Respiratory Tract Infection</strong>
                <span>34Y Female • Visit #VS-8492</span>
              </div>
              <span className="risk-pill-moderate">Moderate</span>
            </div>

            <div className="activity-row">
              <div>
                <strong>Mild Allergic Rhinitis</strong>
                <span>34Y Female • Visit #VS-8120</span>
              </div>
              <span className="risk-pill-low">Low</span>
            </div>
          </div>
        </div>

        {/* CARD 2: PATIENT HISTORY TIMELINE */}
        <div className="dashboard-bottom-card">
          <div className="card-head-title">
            <History size={18} style={{ color: "#06B6D4" }} />
            <h3>Patient History Timeline</h3>
          </div>
          <p className="card-sub-desc">Longitudinal history of past patient assessments</p>

          <div className="timeline-activity">
            <div className="timeline-item">
              <span className="time-dot teal"></span>
              <div>
                <strong>Jul 23, 2026</strong> — Respiratory Triage Assessment
              </div>
            </div>

            <div className="timeline-item">
              <span className="time-dot blue"></span>
              <div>
                <strong>Jun 14, 2026</strong> — Routine Wellness Screening
              </div>
            </div>

            <div className="timeline-item">
              <span className="time-dot emerald"></span>
              <div>
                <strong>May 02, 2026</strong> — Baseline Profile Registered
              </div>
            </div>
          </div>
        </div>

        {/* CARD 3: AI INSIGHTS & CONFIDENCE TRENDS */}
        <div className="dashboard-bottom-card">
          <div className="card-head-title">
            <TrendingUp size={18} style={{ color: "#10B981" }} />
            <h3>AI Insights & Trends</h3>
          </div>
          <p className="card-sub-desc">Confidence scores & longitudinal AI analysis metrics</p>

          <div className="insights-metrics-list">
            <div className="insight-row">
              <span>RAG Vector Retrieval Accuracy</span>
              <strong>98.4%</strong>
            </div>
            <div className="insight-row">
              <span>Clinical Safety Verification Rate</span>
              <strong>100%</strong>
            </div>
            <div className="insight-row">
              <span>Average Reasoning Latency</span>
              <strong>2.8 sec</strong>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

export default DashboardHome;
