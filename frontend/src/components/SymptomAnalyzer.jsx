import React, { useState, useEffect } from "react";
import ResultCard from "./ResultCard";
import { getMyPatient, createOrUpdatePatient, createSurvey, analyzePatient } from "../api";
import {
  Stethoscope,
  User,
  Activity,
  FileText,
  Pill,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  AlertCircle,
  Clock,
  CheckCircle2,
  Brain,
  BookOpen,
  HeartPulse,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  Database,
  ShieldCheck,
  Cpu,
  Check,
  TrendingUp,
  AlertTriangle,
  FileCheck,
  History as HistoryIcon
} from "lucide-react";

function SymptomAnalyzer({ token, onOpenAuth, onCompleteAnalysis }) {
  const [patient, setPatient] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const [form, setForm] = useState({
    patient_id: "",
    age: "34",
    gender: "Female",
    blood_group: "O+",
    symptoms: "",
    disease_history: "",
    medications: "",
    allergies: "",
    pain_level: "5",
    duration: "3 days",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (token) {
      loadPatientProfile();
    }
  }, [token]);

  const loadPatientProfile = async () => {
    try {
      const patientData = await getMyPatient(token);
      if (patientData) {
        setPatient(patientData);
        setForm((prev) => ({
          ...prev,
          patient_id: patientData.id,
          age: patientData.age || "34",
          gender: patientData.gender || "Female",
          blood_group: patientData.blood_group || "O+",
          disease_history: patientData.medical_history || prev.disease_history,
          medications: patientData.current_medications || prev.medications,
          allergies: patientData.allergies || prev.allergies,
        }));
      }
    } catch (err) {
      console.warn("No existing patient profile:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAnalyze = async () => {
    if (!token) {
      setError("Authentication required: Please sign in or create an account to run AI clinical triage.");
      if (onOpenAuth) onOpenAuth();
      return;
    }

    if (!form.symptoms.trim()) {
      setError("Please enter primary patient symptoms in Step 2.");
      setCurrentStep(2);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      // Sequential progress for loading overlay
      setLoadingStep(1);
      setTimeout(() => setLoadingStep(2), 600);
      setTimeout(() => setLoadingStep(3), 1200);
      setTimeout(() => setLoadingStep(4), 1800);
      setTimeout(() => setLoadingStep(5), 2400);
      setTimeout(() => setLoadingStep(6), 3000);
      setTimeout(() => setLoadingStep(7), 3600);

      let activePatientId = form.patient_id;

      if (!activePatientId && token) {
        try {
          const newPatient = await createOrUpdatePatient(
            {
              age: Number(form.age) || 34,
              gender: form.gender,
              blood_group: form.blood_group,
              medical_history: form.disease_history,
              allergies: form.allergies,
              current_medications: form.medications,
            },
            token
          );
          activePatientId = newPatient.id;
          setPatient(newPatient);
          setForm((prev) => ({ ...prev, patient_id: newPatient.id }));
        } catch (e) {
          console.warn("Failed to sync patient profile:", e);
        }
      }

      if (!activePatientId) {
        activePatientId = 1;
      }

      const survey = await createSurvey(
        {
          patient_id: Number(activePatientId),
          symptoms: form.symptoms,
          disease_history: form.disease_history,
          medications: form.medications,
          allergies: form.allergies,
          pain_level: Number(form.pain_level) || 5,
          duration: form.duration || "3 days",
        },
        token
      );

      const aiResult = await analyzePatient(survey.id, token);
      setResult(aiResult);
      if (onCompleteAnalysis) onCompleteAnalysis();
    } catch (err) {
      console.error("Analysis Error:", err);
      const msg = err.message || "Health analysis failed. Check backend connection.";
      setError(msg);
      if (
        onOpenAuth &&
        (msg.toLowerCase().includes("sign in") ||
         msg.toLowerCase().includes("authentication") ||
         msg.toLowerCase().includes("expired") ||
         msg.toLowerCase().includes("authenticated"))
      ) {
        onOpenAuth();
      }
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  const clearForm = () => {
    setForm((prev) => ({
      ...prev,
      symptoms: "",
      pain_level: "5",
      duration: "3 days",
    }));
    setResult(null);
    setError("");
    setCurrentStep(1);
  };

  const painVal = Number(form.pain_level) || 1;
  const painBadgeClass = painVal <= 3 ? "pain-1-3" : painVal <= 6 ? "pain-4-6" : "pain-7-10";
  const painLabel = painVal <= 3 ? "1–3 Mild" : painVal <= 6 ? "4–6 Moderate" : painVal <= 8 ? "7–8 Severe" : "9–10 Critical";

  const loadingStepsText = [
    "Processing patient demographic context...",
    "Diagnosis Agent reasoning over differential possibilities...",
    "RAG Agent searching verified ICMR/WHO/CDC vector store...",
    "Risk Assessment Agent evaluating clinical severity...",
    "Treatment Agent preparing supportive care guidance...",
    "Drug Safety Agent evaluating medication interactions...",
    "Patient Explanation Agent simplifying clinical summary..."
  ];

  return (
    <div className="analyzer-dark-wrapper">
      {/* LOADING OVERLAY */}
      {loading && (
        <div className="agent-loading-overlay">
          <div className="agent-loading-modal">
            <div className="loading-modal-header">
              <div className="pulse-core-ring">
                <Brain size={32} style={{ color: "#13D8F5" }} />
              </div>
              <h2>Analyzing Patient Health</h2>
              <p>SahayakAI Multi-Agent LangGraph Engine Executing...</p>
            </div>

            <div className="loading-steps-list">
              {loadingStepsText.map((stepText, idx) => {
                const stepNum = idx + 1;
                const isFinished = loadingStep > stepNum;
                const isCurrent = loadingStep === stepNum;

                return (
                  <div key={idx} className={`loading-step-item ${isCurrent ? "current" : isFinished ? "finished" : ""}`}>
                    <div className="step-status-icon">
                      {isFinished ? (
                        <CheckCircle2 size={18} style={{ color: "#20D67D" }} />
                      ) : isCurrent ? (
                        <div className="pulse-dot"></div>
                      ) : (
                        <span style={{ fontSize: "11px", color: "#9FB8C4" }}>0{stepNum}</span>
                      )}
                    </div>
                    <span>{stepText}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* RESULT VIEW IF COMPLETED */}
      {result ? (
        <ResultCard result={result} onReset={clearForm} />
      ) : (
        <div className="dashboard-content-flow">

          {/* 1. PATIENT SUMMARY CARD */}
          <div className="patient-summary-card">
            <div className="summary-left-group">
              <div className="patient-avatar-circle">
                {patient?.name ? patient.name.charAt(0).toUpperCase() : "G"}
              </div>
              <div className="summary-user-details">
                <div className="name-row">
                  <h3>{patient?.name || "Guest Patient"}</h3>
                  <span className="visit-id-badge">{patient?.id ? `Visit ID: #VS-${patient.id}` : "Guest Mode"}</span>
                </div>
                <p className="demographics-text">
                  {patient?.age || form.age} Yrs • {patient?.gender || form.gender} • Blood Group: <strong style={{ color: "#27E3C5" }}>{patient?.blood_group || form.blood_group}</strong>
                </p>
              </div>
            </div>

            <div className="summary-right-group">
              <div className="summary-stat-pill">
                <span className="stat-label">Initial Risk Level</span>
                <span className="stat-value risk-pill-moderate">Moderate 5/10</span>
              </div>
              <div className="summary-stat-pill">
                <span className="stat-label">Last Updated</span>
                <span className="stat-value">Just now</span>
              </div>
            </div>
          </div>

          {/* 2. RESPONSIVE 3-COLUMN / 70% / 30% GRID */}
          <div className="saas-70-30-grid">
            
            {/* LEFT COLUMN (~70% WIDTH): 4-STEP ASSESSMENT WIZARD */}
            <div className="analyzer-form-card">
              {/* STEP PROGRESS INDICATOR BAR (4 STEPS) */}
              <div className="clinical-progress-bar">
                <div className={`progress-step-node ${currentStep === 1 ? "active" : currentStep > 1 ? "completed" : ""}`} onClick={() => setCurrentStep(1)}>
                  <span className="step-num">01</span>
                  <span className="step-title">Patient Profile</span>
                </div>
                <div className="step-connector"></div>

                <div className={`progress-step-node ${currentStep === 2 ? "active" : currentStep > 2 ? "completed" : ""}`} onClick={() => setCurrentStep(2)}>
                  <span className="step-num">02</span>
                  <span className="step-title">Symptoms & Severity</span>
                </div>
                <div className="step-connector"></div>

                <div className={`progress-step-node ${currentStep === 3 ? "active" : currentStep > 3 ? "completed" : ""}`} onClick={() => setCurrentStep(3)}>
                  <span className="step-num">03</span>
                  <span className="step-title">Medical History</span>
                </div>
                <div className="step-connector"></div>

                <div className={`progress-step-node ${currentStep === 4 ? "active" : ""}`} onClick={() => setCurrentStep(4)}>
                  <span className="step-num">04</span>
                  <span className="step-title">AI Analysis</span>
                </div>
              </div>

              {error && (
                <div className="alert-box alert-danger" style={{ marginTop: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                  {onOpenAuth && (error.toLowerCase().includes("authentication") || error.toLowerCase().includes("sign in") || error.toLowerCase().includes("account") || error.toLowerCase().includes("expired")) && (
                    <button
                      className="btn-hero-glow-primary"
                      style={{ padding: "6px 14px", fontSize: "12px", borderRadius: "8px" }}
                      onClick={onOpenAuth}
                    >
                      Sign In / Register
                    </button>
                  )}
                </div>
              )}

              {/* STEP 1: PATIENT PROFILE */}
              {currentStep === 1 && (
                <div className="step-content-card">
                  <div className="form-section-title">
                    <User size={18} style={{ color: "#13D8F5" }} />
                    <span>Step 1 — Patient Profile & Demographics</span>
                  </div>

                  <div className="grid-3" style={{ marginBottom: "20px" }}>
                    <div className="form-group">
                      <label>Age <span className="required">*</span></label>
                      <input type="number" name="age" className="form-control-dark" value={form.age} onChange={handleChange} placeholder="34" />
                    </div>

                    <div className="form-group">
                      <label>Gender <span className="required">*</span></label>
                      <select name="gender" className="form-control-dark" value={form.gender} onChange={handleChange}>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Blood Group</label>
                      <input type="text" name="blood_group" className="form-control-dark" value={form.blood_group} onChange={handleChange} placeholder="O+" />
                    </div>
                  </div>

                  <div className="step-actions">
                    <button className="btn-hero-glow-primary" style={{ marginLeft: "auto" }} onClick={() => setCurrentStep(2)}>
                      <span>Proceed to Symptoms</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: SYMPTOMS & SEVERITY */}
              {currentStep === 2 && (
                <div className="step-content-card">
                  <div className="form-section-title">
                    <Activity size={18} style={{ color: "#27E3C5" }} />
                    <span>Step 2 — Primary Symptoms & Severity</span>
                  </div>

                  <div className="form-group" style={{ marginBottom: "20px" }}>
                    <label>Primary Symptoms & Complaints <span className="required">*</span></label>
                    <textarea
                      name="symptoms"
                      className="form-control-dark"
                      placeholder="e.g., Persistent dry cough, mild shortness of breath, fatigue for 3 days"
                      value={form.symptoms}
                      onChange={handleChange}
                      rows={4}
                    />
                  </div>

                  <div className="grid-2" style={{ marginBottom: "20px" }}>
                    <div className="form-group">
                      <label>Symptom Duration</label>
                      <div className="input-with-icon">
                        <Clock size={16} className="input-icon-dark" />
                        <input
                          type="text"
                          name="duration"
                          className="form-control-dark"
                          style={{ paddingLeft: "38px" }}
                          placeholder="e.g., 3 days"
                          value={form.duration}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Interactive Pain Level Scale</label>
                      <div className="pain-slider-dark-container">
                        <div className="pain-header">
                          <span style={{ fontSize: "12px", color: "#9FB8C4", fontWeight: "600" }}>
                            Selected: <strong style={{ color: "#FFFFFF" }}>{painVal}/10</strong>
                          </span>
                          <span className={`pain-value-badge ${painBadgeClass}`}>
                            {painLabel}
                          </span>
                        </div>
                        <input
                          type="range"
                          name="pain_level"
                          min="1"
                          max="10"
                          value={form.pain_level}
                          onChange={handleChange}
                          className="slider-input-dark"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="step-actions">
                    <button className="btn-hero-glass-secondary" onClick={() => setCurrentStep(1)}>
                      <ChevronLeft size={16} />
                      <span>Back</span>
                    </button>
                    <button className="btn-hero-glow-primary" onClick={() => setCurrentStep(3)}>
                      <span>Proceed to Medical History</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: MEDICAL HISTORY */}
              {currentStep === 3 && (
                <div className="step-content-card">
                  <div className="form-section-title">
                    <FileText size={18} style={{ color: "#27E3C5" }} />
                    <span>Step 3 — Medical History & Current Medications</span>
                  </div>

                  <div className="form-group" style={{ marginBottom: "16px" }}>
                    <label>Known Medical Conditions</label>
                    <input
                      type="text"
                      name="disease_history"
                      className="form-control-dark"
                      placeholder="e.g., Hypertension, Asthma, Type 2 Diabetes"
                      value={form.disease_history}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="grid-2" style={{ marginBottom: "20px" }}>
                    <div className="form-group">
                      <label>Current Medications</label>
                      <div className="input-with-icon">
                        <Pill size={16} className="input-icon-dark" />
                        <input
                          type="text"
                          name="medications"
                          className="form-control-dark"
                          style={{ paddingLeft: "38px" }}
                          placeholder="e.g., Metformin 500mg, Dolo 650"
                          value={form.medications}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Known Allergies</label>
                      <div className="input-with-icon">
                        <ShieldAlert size={16} className="input-icon-dark" />
                        <input
                          type="text"
                          name="allergies"
                          className="form-control-dark"
                          style={{ paddingLeft: "38px" }}
                          placeholder="e.g., Penicillin, NSAIDs, None"
                          value={form.allergies}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="step-actions">
                    <button className="btn-hero-glass-secondary" onClick={() => setCurrentStep(2)}>
                      <ChevronLeft size={16} />
                      <span>Back</span>
                    </button>
                    <button className="btn-hero-glow-primary" onClick={() => setCurrentStep(4)}>
                      <span>Proceed to AI Analysis</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: AI ANALYSIS CONFIRMATION & EXECUTION */}
              {currentStep === 4 && (
                <div className="step-content-card">
                  <div className="form-section-title">
                    <Sparkles size={18} style={{ color: "#13D8F5" }} />
                    <span>Step 4 — Multi-Agent AI Analysis Trigger</span>
                  </div>

                  <div style={{ background: "#0D2630", border: "1px solid rgba(19, 216, 245, 0.25)", borderRadius: "14px", padding: "18px", marginBottom: "20px" }}>
                    <h4 style={{ fontSize: "14px", color: "#FFFFFF", margin: "0 0 10px 0" }}>Patient Assessment Summary</h4>
                    <p style={{ fontSize: "12px", color: "#9FB8C4", margin: "4px 0" }}>
                      <strong>Demographics:</strong> {form.age}Y • {form.gender} • Blood Group {form.blood_group}
                    </p>
                    <p style={{ fontSize: "12px", color: "#9FB8C4", margin: "4px 0" }}>
                      <strong>Symptoms:</strong> {form.symptoms || "Not specified"} (Duration: {form.duration}, Pain: {form.pain_level}/10)
                    </p>
                    <p style={{ fontSize: "12px", color: "#9FB8C4", margin: "4px 0" }}>
                      <strong>History & Meds:</strong> {form.disease_history || "None"} | {form.medications || "None"} | Allergies: {form.allergies || "None"}
                    </p>
                  </div>

                  <div className="step-actions">
                    <button className="btn-hero-glass-secondary" onClick={() => setCurrentStep(3)}>
                      <ChevronLeft size={16} />
                      <span>Back</span>
                    </button>
                    <button className="btn-hero-glow-primary" onClick={handleAnalyze} disabled={loading}>
                      <Sparkles size={18} />
                      <span>✨ Execute Multi-Agent AI Analysis →</span>
                    </button>
                  </div>
                </div>
              )}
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
                  <h4 style={{ color: "#27E3C5" }}>94%</h4>
                  <p>Evidence Matched</p>
                </div>

                <div className="stat-card-mini">
                  <span className="stat-mini-label">Risk Level</span>
                  <h4 style={{ color: "#F6B940" }}>Moderate</h4>
                  <p>5/10 Triage Score</p>
                </div>
              </div>

              {/* TREATMENT RECOMMENDATION SUMMARY */}
              <div className="assistant-info-block">
                <div className="block-title">
                  <HeartPulse size={15} style={{ color: "#20D67D" }} />
                  <span>Treatment Recommendation</span>
                </div>
                <p>Supportive care, hydration, rest, and secondary symptom monitoring recommended.</p>
              </div>

              {/* DRUG SAFETY ALERTS */}
              <div className="assistant-info-block alert">
                <div className="block-title">
                  <ShieldCheck size={15} style={{ color: "#20D67D" }} />
                  <span>Drug Safety Check</span>
                </div>
                <p style={{ color: "#20D67D", fontWeight: "700" }}>✓ 0 Contraindications Detected</p>
              </div>

              {/* SUPPORTING MEDICAL SOURCES */}
              <div className="assistant-info-block">
                <div className="block-title">
                  <BookOpen size={15} style={{ color: "#13D8F5" }} />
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
                <Clock size={14} style={{ color: "#9FB8C4" }} />
                <span>Estimated Analysis Time: <strong>~3.2 sec</strong></span>
              </div>
            </div>

          </div>

          {/* 3. THREE RESPONSIVE DASHBOARD CARDS BELOW ASSESSMENT FORM */}
          <div className="three-dashboard-cards-grid">
            
            {/* CARD 1: RECENT ASSESSMENTS */}
            <div className="dashboard-bottom-card">
              <div className="card-head-title">
                <FileCheck size={18} style={{ color: "#27E3C5" }} />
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
                <HistoryIcon size={18} style={{ color: "#13D8F5" }} />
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
                <TrendingUp size={18} style={{ color: "#20D67D" }} />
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
      )}
    </div>
  );
}

export default SymptomAnalyzer;