import React from "react";
import {
  Stethoscope,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Brain,
  BookOpen,
  AlertTriangle,
  HeartPulse,
  Pill,
  MessageSquare,
  Activity,
  CheckCircle2,
  Users,
  Zap,
  Lock,
  Layers,
  FileCheck
} from "lucide-react";

function LandingPage({ onStartAnalysis, onOpenAuth, token }) {
  const agentsList = [
    { name: "Diagnosis Agent", icon: <Brain size={20} />, role: "Differential Diagnostic Reasoning" },
    { name: "RAG Retrieval Agent", icon: <BookOpen size={20} />, role: "FAISS Medical Knowledge Base" },
    { name: "Risk Assessment Agent", icon: <AlertTriangle size={20} />, role: "Clinically Calibrated Triage" },
    { name: "Treatment Agent", icon: <HeartPulse size={20} />, role: "Supportive Self-Care Guidance" },
    { name: "Drug Safety Agent", icon: <Pill size={20} />, role: "Medication Interaction Check" },
    { name: "Explanation Agent", icon: <MessageSquare size={20} />, role: "Elderly-Friendly Translation" },
    { name: "Memory Agent", icon: <Layers size={20} />, role: "Longitudinal Context Persistence" },
  ];

  const handleWorkflowClick = (e) => {
    e.preventDefault();
    const elem = document.getElementById("how-it-works");
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="landing-container">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-left">
            <div className="hero-badge">
              <Sparkles size={14} />
              <span>AI-Powered Elderly Healthcare</span>
            </div>

            <h1 className="hero-headline">
              Smarter Healthcare.<br />
              <span className="gradient-text">More Human Care.</span>
            </h1>

            <p className="hero-subheading">
              SahayakAI combines Multi-Agent AI workflows and verified medical knowledge to deliver personalized, explainable, and evidence-grounded healthcare guidance for elderly patients and caregivers.
            </p>

            <div className="hero-cta-group">
              <button type="button" className="btn-hero-primary" onClick={onStartAnalysis}>
                <span>Start Health Analysis</span>
                <ArrowRight size={18} />
              </button>

              <a href="#how-it-works" className="btn-hero-secondary" onClick={handleWorkflowClick}>
                <span>Explore Workflow</span>
              </a>
            </div>

            <div className="hero-trust-indicators">
              <div className="trust-indicator">
                <ShieldCheck size={18} style={{ color: "#2dd4bf" }} />
                <span>ICMR & WHO RAG Grounded</span>
              </div>
              <div className="trust-indicator">
                <Brain size={18} style={{ color: "#38bdf8" }} />
                <span>7 Multi-Agent Nodes</span>
              </div>
              <div className="trust-indicator">
                <Lock size={18} style={{ color: "#a7f3d0" }} />
                <span>JWT-Protected Access</span>
              </div>
            </div>

            <div className="clinical-disclaimer-bar" role="note">
              <AlertTriangle size={16} style={{ color: "#fbbf24", flexShrink: 0 }} />
              <span>
                <strong>Educational Prototype:</strong> SahayakAI provides informational support only and is not a medical diagnosis or substitute for professional healthcare advice.
              </span>
            </div>
          </div>

          <div className="hero-right">
            <div className="hero-visual-card">
              {/* Floating Hologram Glass Cards */}
              <div className="glass-card card-top-left">
                <Activity size={18} style={{ color: "#2dd4bf" }} />
                <div>
                  <label>Clinical Risk</label>
                  <strong>Calibrated Triage</strong>
                </div>
              </div>

              <div className="glass-card card-top-right">
                <BookOpen size={18} style={{ color: "#38bdf8" }} />
                <div>
                  <label>FAISS Knowledge</label>
                  <strong>Verified Guidelines</strong>
                </div>
              </div>

              {/* Main Glowing Assistant Core */}
              <div className="hologram-core">
                <div className="core-ring ring-1"></div>
                <div className="core-ring ring-2"></div>
                <div className="core-icon">
                  <Stethoscope size={48} />
                </div>
                <div className="heartbeat-pulse">
                  <svg viewBox="0 0 500 100" className="pulse-svg">
                    <path d="M0,50 L150,50 L170,10 L190,90 L210,30 L230,70 L250,50 L500,50" fill="none" stroke="#2dd4bf" strokeWidth="3" />
                  </svg>
                </div>
              </div>

              <div className="glass-card card-bottom-left">
                <Sparkles size={18} style={{ color: "#f59e0b" }} />
                <div>
                  <label>Multi-Agent Graph</label>
                  <strong>7 Agents Active</strong>
                </div>
              </div>

              <div className="glass-card card-bottom-right">
                <Layers size={18} style={{ color: "#a78bfa" }} />
                <div>
                  <label>Patient Memory</label>
                  <strong>Longitudinal Context</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST / TECHNOLOGY STRIP */}
      <section className="tech-strip-section">
        <div className="section-container">
          <p className="strip-title">POWERED BY INTELLIGENT MULTI-AGENT HEALTHCARE AI</p>
          <div className="strip-grid">
            <div className="strip-card">
              <Brain size={24} className="strip-icon" />
              <h3>Multi-Agent AI</h3>
              <p>LangGraph stateful workflow coordination</p>
            </div>
            <div className="strip-card">
              <BookOpen size={24} className="strip-icon" />
              <h3>RAG Grounding</h3>
              <p>Vector similarity search over medical guidelines</p>
            </div>
            <div className="strip-card">
              <ShieldCheck size={24} className="strip-icon" />
              <h3>Safety-First Reasoning</h3>
              <p>Differential possibilities, not confirmed diagnoses</p>
            </div>
            <div className="strip-card">
              <Activity size={24} className="strip-icon" />
              <h3>Risk Calibration</h3>
              <p>Dynamic scoring with red-flag watchlist</p>
            </div>
            <div className="strip-card">
              <Users size={24} className="strip-icon" />
              <h3>Elderly-Centered Care</h3>
              <p>Clear, empathetic patient-friendly summaries</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW SAHAYAKAI WORKS */}
      <section id="how-it-works" className="workflow-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">How SahayakAI Works</span>
            <h2>Evidence-Grounded 4-Step Clinical Flow</h2>
            <p>From initial symptom entry to comprehensive RAG-grounded health report</p>
          </div>

          <div className="workflow-steps-grid">
            <div className="workflow-step-card">
              <div className="step-number">01</div>
              <h3>Patient Survey Entry</h3>
              <p>Collects patient demographics, primary symptoms, duration, pain scale (1-10), history, meds, and allergies.</p>
            </div>

            <div className="workflow-step-card">
              <div className="step-number">02</div>
              <h3>Multi-Agent LangGraph</h3>
              <p>Stateful graph nodes execute differential reasoning, drug safety, and risk assessment sequentially.</p>
            </div>

            <div className="workflow-step-card">
              <div className="step-number">03</div>
              <h3>RAG FAISS Retrieval</h3>
              <p>Searches vector store for verified ICMR and WHO clinical management guidelines matching symptoms.</p>
            </div>

            <div className="workflow-step-card">
              <div className="step-number">04</div>
              <h3>Explainable Health Report</h3>
              <p>Generates structured report with differential conditions, RAG citations, drug safety, and print support.</p>
            </div>
          </div>
        </div>
      </section>

      {/* AI AGENT ECOSYSTEM */}
      <section className="agents-ecosystem-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">Multi-Agent Ecosystem</span>
            <h2>7 Specialized AI Agents Working Together</h2>
            <p>Collaborative multi-agent architecture for transparent, explainable clinical triage</p>
          </div>

          <div className="ecosystem-grid">
            {agentsList.map((agent, idx) => (
              <div key={idx} className="ecosystem-agent-card">
                <div className="agent-icon-box">{agent.icon}</div>
                <div className="agent-text">
                  <h3>{agent.name}</h3>
                  <p>{agent.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KEY FEATURES GRID */}
      <section id="features" className="features-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-badge">Core Capabilities</span>
            <h2>Built for Elderly Healthcare Excellence</h2>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <BookOpen size={28} className="feature-icon" />
              <h3>Evidence-Grounded Answers</h3>
              <p>All medical insights are grounded in retrieved vector database sources with exact supporting snippets.</p>
            </div>

            <div className="feature-card">
              <Activity size={28} className="feature-icon" />
              <h3>Calibrated Risk Scoring</h3>
              <p>Logically evaluated 1–10 risk scale that separates uncomplicated symptoms from emergency red flags.</p>
            </div>

            <div className="feature-card">
              <Pill size={28} className="feature-icon" />
              <h3>Drug Safety Checks</h3>
              <p>Checks medication lists for safety concerns without inventing non-existent drug interactions.</p>
            </div>

            <div className="feature-card">
              <Layers size={28} className="feature-icon" />
              <h3>Patient Health Memory</h3>
              <p>Stores longitudinal patient context for complete history tracking across multiple health surveys.</p>
            </div>

            <div className="feature-card">
              <MessageSquare size={28} className="feature-icon" />
              <h3>Explainable AI Reports</h3>
              <p>Transparent reasoning breakdowns so patients and caregivers understand why conditions were suggested.</p>
            </div>

            <div className="feature-card">
              <FileCheck size={28} className="feature-icon" />
              <h3>Caregiver-Friendly PDF Export</h3>
              <p>Clean report export formatted specifically for printing and presenting to healthcare providers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SAFETY & TRUST COMMITMENT */}
      <section className="safety-section">
        <div className="section-container">
          <div className="safety-card">
            <div className="safety-header">
              <ShieldCheck size={32} style={{ color: "#2dd4bf" }} />
              <div>
                <h2>Built with Safety at the Core</h2>
                <p>SahayakAI adheres to strict clinical AI safety principles</p>
              </div>
            </div>

            <div className="safety-commitments-grid">
              <div className="safety-item">
                <CheckCircle2 size={18} className="check-icon" />
                <span><strong>Possible Conditions Only:</strong> Never labels output as a confirmed medical diagnosis.</span>
              </div>
              <div className="safety-item">
                <CheckCircle2 size={18} className="check-icon" />
                <span><strong>Grounded RAG Sources:</strong> Medical claims are referenced back to verified clinical guidelines.</span>
              </div>
              <div className="safety-item">
                <CheckCircle2 size={18} className="check-icon" />
                <span><strong>No Speculative Interactions:</strong> Does not invent drug interactions for single medication entries.</span>
              </div>
              <div className="safety-item">
                <CheckCircle2 size={18} className="check-icon" />
                <span><strong>Missing-Data Awareness:</strong> Disclaims limitations when objective vital signs are missing.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA BANNER */}
      <section className="final-cta-section">
        <div className="section-container">
          <div className="cta-banner-box">
            <h2>Your Health. Explained Clearly.</h2>
            <p>Experience SahayakAI Multi-Agent RAG Healthcare Assistance live.</p>
            <button type="button" className="btn-hero-primary" style={{ margin: "20px auto 0 auto" }} onClick={onStartAnalysis}>
              <span>Start Your Health Analysis</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
