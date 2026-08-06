import React, { useState } from "react";
import {
  FileText,
  Printer,
  PlusCircle,
  AlertTriangle,
  Activity,
  Brain,
  BookOpen,
  HeartPulse,
  Pill,
  MessageSquare,
  History,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Info,
  Calendar,
  User,
  Clock,
  ExternalLink
} from "lucide-react";

function ResultCard({ result, onReset }) {
  const [reasoningExpanded, setReasoningExpanded] = useState(true);
  const [riskReasoningExpanded, setRiskReasoningExpanded] = useState(false);

  if (!result) return null;

  // Patient Data Extraction
  const patient = result.patient || result.survey || {};
  const symptoms = patient.symptoms || result.symptoms || "Not provided";
  const medicalHistory = patient.disease_history || patient.medical_history || result.disease_history || result.medical_history || "Not provided";
  const medications = patient.medications || result.medications || "Not provided";
  const allergies = patient.allergies || result.allergies || "None reported";
  const painLevel = patient.pain_level ?? result.pain_level ?? "Not provided";
  const duration = patient.duration ?? result.duration ?? "Not provided";

  // Diagnosis Data Extraction
  const diagnosis = result.diagnosis || {};
  const conditions = diagnosis.conditions || diagnosis.possible_conditions || result.possible_conditions || [];
  const reasoning = diagnosis.reasoning || diagnosis.diagnosis_reasoning || result.diagnosis_reasoning || [];

  // Risk Data Extraction
  const risk = result.risk_assessment || result.risk || {};
  const riskLevel = risk.level || risk.risk_level || result.risk_level || "Moderate";
  const riskScore = risk.score ?? risk.risk_score ?? result.risk_score ?? 5;
  const immediateAttention = risk.immediateAttention || risk.immediate_attention || "Monitor symptoms and consult a healthcare professional if symptoms worsen.";
  const riskReasoning = risk.reasoning || [];

  // Treatment Data Extraction
  const treatment = result.treatment || result.treatment_recommendation || {};
  const generalCare = treatment.generalCare || treatment.general_care || [];
  const lifestyle = treatment.lifestyle || treatment.lifestyle_suggestions || [];
  const monitoring = treatment.monitoring || treatment.monitoring_advice || [];

  // Drug Data Extraction
  const drug = result.drug_information || result.drugInfo || {};
  const drugMedications = Array.isArray(drug.medications) ? drug.medications : [];
  const safety = drug.safety_concerns || drug.safety || [];
  const allergyPrecautions = drug.allergy_precautions || [];
  const doctorQuestions = drug.doctor_questions || [];

  // Explanation & Emergency Data
  const explanation = result.patient_explanation || result.explanation || {};
  const simpleExplanation = explanation.simple || explanation.simple_explanation || "Please consult a healthcare professional for an evaluation of your symptoms.";
  const severityExplanation = explanation.severity || explanation.severity_explanation || "The seriousness of the condition depends on symptom progression and medical history.";
  const warningSigns = result.warning_signs || risk.warning_signs || diagnosis.warning_signs || [];
  const nextSteps = result.next_steps || result.recommended_next_steps || diagnosis.next_steps || [];
  const emergencySigns = result.emergency_signs || result.when_to_seek_help || explanation.when_to_seek_help || warningSigns;
  const memory = result.memory || {};

  // Safe Array Normalizers
  const safeConditions = Array.isArray(conditions) ? conditions : [];
  const safeReasoning = Array.isArray(reasoning) ? reasoning : [String(reasoning)];
  const safeWarningSigns = Array.isArray(warningSigns) ? warningSigns : [String(warningSigns)];
  const safeNextSteps = Array.isArray(nextSteps) ? nextSteps : [String(nextSteps)];
  const safeGeneralCare = Array.isArray(generalCare) ? generalCare : [];
  const safeLifestyle = Array.isArray(lifestyle) ? lifestyle : [];
  const safeMonitoring = Array.isArray(monitoring) ? monitoring : [];
  const safeSafety = Array.isArray(safety) ? safety : [String(safety)];
  const safeAllergyPrecautions = Array.isArray(allergyPrecautions) ? allergyPrecautions : [];
  const safeDoctorQuestions = Array.isArray(doctorQuestions) ? doctorQuestions : [];
  const safeEmergencySigns = Array.isArray(emergencySigns) ? emergencySigns : [];
  const safeRiskReasoning = Array.isArray(riskReasoning) ? riskReasoning : [String(riskReasoning)];

  // RAG Sources
  const ragInfo = result.rag_information || {};
  const ragSources = ragInfo.sources || result.rag_sources || [];

  // Risk styling helpers
  const getRiskBadgeClass = (lvl) => {
    const l = String(lvl).toLowerCase();
    if (l === "high" || l === "critical") return "risk-high";
    if (l === "low") return "risk-low";
    return "risk-medium";
  };

  const highestCondition = safeConditions.length > 0 ? (typeof safeConditions[0] === "string" ? safeConditions[0] : safeConditions[0].name || safeConditions[0].condition) : "N/A";

  const reportDate = new Date().toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit"
  });

  return (
    <div className="report-wrapper">
      {/* 1. TOP REPORT BANNER */}
      <div className="report-top-banner">
        <div className="banner-title">
          <h2>
            <FileText size={28} />
            <span>AI Health Assessment Report</span>
          </h2>
          <p>Generated on {reportDate} • Grounded in FAISS Knowledge Base</p>
        </div>

        <div className="banner-actions">
          {onReset && (
            <button className="btn-nav-action" style={{ background: "rgba(255,255,255,0.15)", color: "#ffffff", border: "1px solid rgba(255,255,255,0.25)" }} onClick={onReset}>
              <PlusCircle size={16} />
              <span>New Analysis</span>
            </button>
          )}

          <button className="btn-nav-action primary" onClick={() => window.print()}>
            <Printer size={16} />
            <span>Export / Print PDF</span>
          </button>
        </div>
      </div>

      {/* 2. SUMMARY STAT CARDS ROW */}
      <div className="report-stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: "rgba(18, 199, 229, 0.15)", color: "#12C7E5" }}>
            <Activity size={24} />
          </div>
          <div className="stat-info">
            <label>Risk Level</label>
            <h3>
              <span className={`risk-badge ${getRiskBadgeClass(riskLevel)}`}>{riskLevel}</span>
            </h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: "rgba(245, 158, 11, 0.15)", color: "#F59E0B" }}>
            <AlertTriangle size={24} />
          </div>
          <div className="stat-info">
            <label>Risk Score</label>
            <h3>{riskScore} / 10</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: "rgba(56, 189, 248, 0.15)", color: "#38bdf8" }}>
            <Brain size={24} />
          </div>
          <div className="stat-info">
            <label>Top Differential</label>
            <h3 style={{ fontSize: "15px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "160px" }}>
              {highestCondition}
            </h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: "rgba(36, 227, 197, 0.15)", color: "#24E3C5" }}>
            <BookOpen size={24} />
          </div>
          <div className="stat-info">
            <label>RAG Sources</label>
            <h3>{ragSources.length} Grounded</h3>
          </div>
        </div>
      </div>

      {/* 3. RISK VISUALIZATION CARD */}
      <div className="card-section">
        <div className="section-header-row">
          <h3>
            <AlertTriangle style={{ color: "var(--risk-moderate)" }} size={20} />
            <span>Clinical Risk Assessment</span>
          </h3>
          <span className={`risk-badge ${getRiskBadgeClass(riskLevel)}`}>{riskLevel} Risk ({riskScore}/10)</span>
        </div>

        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#9FB8C4", fontWeight: "600", marginBottom: "6px" }}>
            <span>Low (1-3)</span>
            <span>Moderate (4-6)</span>
            <span>High (7-8)</span>
            <span>Critical (9-10)</span>
          </div>
          <div className="progress-track" style={{ height: "12px" }}>
            <div
              className="progress-bar-fill"
              style={{
                width: `${(Math.min(Math.max(Number(riskScore), 1), 10) / 10) * 100}%`,
                background: Number(riskScore) >= 9 ? "#ef4444" : Number(riskScore) >= 7 ? "#f97316" : Number(riskScore) >= 4 ? "#f59e0b" : "#10b981"
              }}
            />
          </div>
        </div>

        <div className="immediate-attention-box" style={{ background: "#12313D", border: "1px solid rgba(18, 199, 229, 0.2)", padding: "16px", borderRadius: "12px", marginBottom: "12px" }}>
          <h4 style={{ fontSize: "13px", fontWeight: "700", color: "#24E3C5", marginBottom: "6px" }}>Immediate Attention Guidance</h4>
          <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1", lineHeight: "1.5" }}>{immediateAttention}</p>
        </div>

        {safeRiskReasoning.length > 0 && (
          <div className="accordion-item">
            <div className="accordion-header" onClick={() => setRiskReasoningExpanded(!riskReasoningExpanded)}>
              <span>Why this risk level? (Clinical Reasoning)</span>
              {riskReasoningExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
            {riskReasoningExpanded && (
              <div className="accordion-body">
                <ul className="bullet-list">
                  {safeRiskReasoning.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. POSSIBLE CONDITIONS SECTION */}
      <div className="card-section">
        <div className="section-header-row">
          <h3>
            <Brain style={{ color: "var(--primary-teal)" }} size={20} />
            <span>Possible Conditions (Differential Diagnostic Reasoning)</span>
          </h3>
          <span className="badge-tag">Evidence-Grounded Differential</span>
        </div>

        <p style={{ fontSize: "12px", color: "#9FB8C4", marginBottom: "16px" }}>
          💡 <strong>Notice:</strong> The following are potential differential possibilities generated for clinical consultation, <strong>NOT</strong> confirmed diagnoses.
        </p>

        {safeConditions.length > 0 ? (
          safeConditions.map((cond, idx) => {
            const condName = typeof cond === "string" ? cond : cond.name || cond.condition || "Unspecified Condition";
            let rawConf = typeof cond === "object" ? (cond.confidence ?? cond.probability ?? 35) : 35;
            if (typeof rawConf === "string") rawConf = rawConf.replace("%", "").trim();
            let confNum = Number(rawConf);
            if (isNaN(confNum)) confNum = 35;
            if (confNum > 0 && confNum <= 1.0) confNum = confNum * 100;
            const finalConf = Math.round(Math.min(Math.max(confNum, 0), 100));

            return (
              <div key={idx} className="condition-item-card">
                <div className="condition-item-header">
                  <span className="condition-name">{condName}</span>
                  <span className="confidence-chip">{finalConf}% Match</span>
                </div>
                <div className="progress-track">
                  <div className="progress-bar-fill" style={{ width: `${finalConf}%` }} />
                </div>
              </div>
            );
          })
        ) : (
          <p style={{ fontSize: "13px", color: "#9FB8C4" }}>No differential conditions were generated.</p>
        )}
      </div>

      {/* 5. DIAGNOSIS REASONING */}
      {safeReasoning.length > 0 && (
        <div className="card-section">
          <div className="section-header-row">
            <h3>
              <FileText style={{ color: "#38bdf8" }} size={20} />
              <span>Diagnostic Reasoning & Clinical Correlation</span>
            </h3>
          </div>

          <ul className="bullet-list">
            {safeReasoning.map((r, idx) => (
              <li key={idx}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 6. WARNING SIGNS */}
      {safeWarningSigns.length > 0 && (
        <div className="card-section">
          <div className="section-header-row">
            <h3>
              <AlertTriangle style={{ color: "#F04D5E" }} size={20} />
              <span>Red Flag Warning Signs</span>
            </h3>
            <span className="badge-tag" style={{ background: "rgba(240, 77, 94, 0.15)", color: "#F04D5E", border: "1px solid rgba(240, 77, 94, 0.3)" }}>Urgent Watchlist</span>
          </div>

          <div className="warning-signs-grid">
            {safeWarningSigns.map((sign, idx) => (
              <div key={idx} className="warning-item-card">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
                <span>{sign}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. RECOMMENDED NEXT STEPS */}
      {safeNextSteps.length > 0 && (
        <div className="card-section">
          <div className="section-header-row">
            <h3>
              <CheckCircle2 style={{ color: "#20D67D" }} size={20} />
              <span>Recommended Next Steps</span>
            </h3>
          </div>

          <ul className="bullet-list">
            {safeNextSteps.map((step, idx) => (
              <li key={idx}>✓ {step}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 8. TREATMENT RECOMMENDATIONS */}
      <div className="card-section">
        <div className="section-header-row">
          <h3>
            <HeartPulse style={{ color: "#24E3C5" }} size={20} />
            <span>Supportive Care & Lifestyle Guidance</span>
          </h3>
          <span className="badge-tag">Informational Self-Care</span>
        </div>

        <div className="care-cards-grid">
          <div className="care-card">
            <div className="care-card-title">💧 General Care</div>
            <ul className="bullet-list">
              {safeGeneralCare.length > 0 ? safeGeneralCare.map((c, i) => <li key={i}>{c}</li>) : <li>Keep patient comfortable and hydrated.</li>}
            </ul>
          </div>

          <div className="care-card">
            <div className="care-card-title">🌿 Lifestyle Suggestions</div>
            <ul className="bullet-list">
              {safeLifestyle.length > 0 ? safeLifestyle.map((l, i) => <li key={i}>{l}</li>) : <li>Maintain rest and adequate nutrition.</li>}
            </ul>
          </div>

          <div className="care-card">
            <div className="care-card-title">📊 Monitoring Advice</div>
            <ul className="bullet-list">
              {safeMonitoring.length > 0 ? safeMonitoring.map((m, i) => <li key={i}>{m}</li>) : <li>Monitor body temperature and symptoms regularly.</li>}
            </ul>
          </div>
        </div>
      </div>

      {/* 9. DRUG INFORMATION & SAFETY */}
      <div className="card-section">
        <div className="section-header-row">
          <h3>
            <Pill style={{ color: "#8b5cf6" }} size={20} />
            <span>Medication Safety & Educational Information</span>
          </h3>
          <span className="badge-tag">Pharmacology Check</span>
        </div>

        {drugMedications.length > 0 ? (
          drugMedications.map((med, idx) => {
            const mName = typeof med === "string" ? med : med.name || "Medication";
            const mPurpose = typeof med === "object" ? med.purpose : "Educational drug information";
            const mSideFx = typeof med === "object" && Array.isArray(med.common_side_effects) ? med.common_side_effects : [];

            return (
              <div key={idx} className="medication-card-item">
                <div className="med-header">💊 {mName}</div>
                <div className="med-purpose"><strong style={{ color: "#24E3C5" }}>Clinical Purpose:</strong> <span style={{ color: "#cbd5e1" }}>{mPurpose}</span></div>
                {mSideFx.length > 0 && (
                  <div style={{ marginTop: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "700", color: "#9FB8C4" }}>Common Side Effects:</span>
                    <ul className="bullet-list" style={{ marginTop: "4px" }}>
                      {mSideFx.map((fx, fi) => <li key={fi}>{fx}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p style={{ fontSize: "13px", color: "#9FB8C4" }}>No active prescription medication details recorded.</p>
        )}

        {safeSafety.length > 0 && (
          <div style={{ marginTop: "16px", background: "rgba(245, 185, 66, 0.12)", border: "1px solid rgba(245, 185, 66, 0.3)", padding: "16px", borderRadius: "14px" }}>
            <h4 style={{ fontSize: "14px", fontWeight: "800", color: "#F5B942", marginBottom: "8px" }}>⚠️ Safety & Interaction Guidance</h4>
            <ul className="bullet-list">
              {safeSafety.map((s, i) => <li key={i} style={{ color: "#fef08a" }}>{s}</li>)}
            </ul>
          </div>
        )}
      </div>

      {/* 10. UNDERSTANDING YOUR HEALTH (PATIENT-FRIENDLY EXPLANATION) */}
      <div className="card-section">
        <div className="section-header-row">
          <h3>
            <MessageSquare style={{ color: "#38bdf8" }} size={20} />
            <span>Understanding Your Health (Patient-Friendly Summary)</span>
          </h3>
          <span className="badge-tag">Elderly Guidance</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ background: "#12313D", padding: "16px", borderRadius: "12px", border: "1px solid rgba(18, 199, 229, 0.18)" }}>
            <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#24E3C5", marginBottom: "6px" }}>What Your Symptoms Mean:</h4>
            <p style={{ margin: 0, fontSize: "14px", color: "#cbd5e1", lineHeight: "1.6" }}>{simpleExplanation}</p>
          </div>

          <div style={{ background: "#12313D", padding: "16px", borderRadius: "12px", border: "1px solid rgba(18, 199, 229, 0.18)" }}>
            <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#24E3C5", marginBottom: "6px" }}>Severity Assessment:</h4>
            <p style={{ margin: 0, fontSize: "14px", color: "#cbd5e1", lineHeight: "1.6" }}>{severityExplanation}</p>
          </div>
        </div>
      </div>

      {/* 11. PATIENT MEMORY TIMELINE */}
      <div className="card-section">
        <div className="section-header-row">
          <h3>
            <History style={{ color: "#f59e0b" }} size={20} />
            <span>Patient Stored Memory Context</span>
          </h3>
          <span className="badge-tag">Longitudinal Memory</span>
        </div>

        <div className="memory-grid-timeline">
          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Symptoms</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{memory.symptoms || symptoms}</span>
          </div>

          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Medical History</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{memory.medical_history || medicalHistory}</span>
          </div>

          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Current Meds</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{typeof memory.medications === "string" ? memory.medications : medications}</span>
          </div>

          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Allergies</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{memory.allergies || allergies}</span>
          </div>

          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Duration</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{memory.duration || duration}</span>
          </div>

          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Pain Level</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{memory.pain_level ?? painLevel}/10</span>
          </div>

          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Risk Level</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{memory.risk_level || riskLevel}</span>
          </div>

          <div className="memory-item">
            <label style={{ color: "#9FB8C4" }}>Stored Possibilities</label>
            <span style={{ color: "#ffffff", fontWeight: "700" }}>{safeConditions.length} Conditions</span>
          </div>
        </div>
      </div>

      {/* 12. EVIDENCE & MEDICAL SOURCES (RAG CITATIONS) */}
      {ragSources.length > 0 && (
        <div className="card-section">
          <div className="section-header-row">
            <h3>
              <BookOpen style={{ color: "#38bdf8" }} size={20} />
              <span>Evidence & Medical Sources (RAG Knowledge Citations)</span>
            </h3>
            <span className="badge-tag">
              <ShieldCheck size={12} style={{ marginRight: "4px" }} /> Verified Knowledge Base
            </span>
          </div>

          <p style={{ fontSize: "13px", color: "#9FB8C4", margin: "0 0 16px 0" }}>
            AI responses are grounded using retrieved clinical management guidelines from the SahayakAI vector store:
          </p>

          <div className="citations-grid">
            {ragSources.map((src, idx) => (
              <div key={idx} className="citation-card">
                <div>
                  <div className="citation-card-header">
                    <span className="citation-title">📖 {src.title || "Clinical Guideline"}</span>
                    <span className="citation-score-badge">Relevance: {src.score}</span>
                  </div>

                  <div className="citation-meta">
                    {src.organization && (
                      <span className="meta-chip">🏥 {src.organization}</span>
                    )}
                    {src.page_section && src.page_section !== "N/A" && (
                      <span className="meta-chip" style={{ background: "rgba(18, 199, 229, 0.12)", color: "#24E3C5" }}>
                        📄 {src.page_section}
                      </span>
                    )}
                  </div>

                  <p className="citation-snippet">"{src.snippet}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 13. MEDICAL DISCLAIMER */}
      <div className="disclaimer">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "700", marginBottom: "4px" }}>
          <AlertCircle size={18} />
          <span>Medical AI Disclaimer</span>
        </div>
        SahayakAI is an AI-powered healthcare assistant designed to provide evidence-grounded informational support for patient guidance and clinical triage. It does not provide definitive medical diagnoses, prescriptions, or emergency treatment. Always consult a qualified healthcare professional before making clinical decisions.
      </div>
    </div>
  );
}

export default ResultCard;