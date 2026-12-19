import React, { useState, useEffect } from "react";
import ResultCard from "./ResultCard";
import { API_BASE_URL } from "../api";
import { User, Calendar, Droplet, FileText, Activity, AlertCircle, History as HistoryIcon, RefreshCw, Sparkles, Settings, ShieldCheck, Check } from "lucide-react";

function PatientDashboard({ token, activeTab = "history", onStartNewAnalysis }) {
  const [patient, setPatient] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  const API_BASE = API_BASE_URL;

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      if (token) {
        const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
        const patientRes = await fetch(`${API_BASE}/patients/me`, { headers });
        if (patientRes.ok) {
          const patientData = await patientRes.json();
          setPatient(patientData);

          const reportsRes = await fetch(`${API_BASE}/reports/patient/${patientData.id}`, { headers });
          if (reportsRes.ok) {
            const reportsData = await reportsRes.json();
            setReports(Array.isArray(reportsData) ? reportsData : []);
            if (Array.isArray(reportsData) && reportsData.length > 0) {
              setSelectedReport(reportsData[0]);
            }
          }
        }
      }
    } catch (err) {
      console.warn("Could not load backend patient history:", err);
      setError("Could not connect to the backend API to load patient history. Please verify the server is running.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dark-glass-section" style={{ textAlign: "center", padding: "48px" }}>
        <RefreshCw className="spin" size={32} style={{ color: "#13D8F5", marginBottom: "12px" }} />
        <h3 style={{ color: "#ffffff" }}>Loading Patient Health Record & History...</h3>
      </div>
    );
  }

  // SETTINGS TAB VIEW
  if (activeTab === "settings") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        <div className="dark-glass-section">
          <div className="card-head-title" style={{ marginBottom: "12px" }}>
            <Settings size={22} style={{ color: "#13D8F5" }} />
            <h2 style={{ fontSize: "20px", fontWeight: "800", margin: 0, color: "#ffffff" }}>Application Settings & Preferences</h2>
          </div>
          <p style={{ color: "#9FB8C4", fontSize: "14px", margin: "0 0 24px 0" }}>
            Preview of clinical AI parameters and active safety controls. Backend preference persistence is planned for a future update.
          </p>

          <div className="grid-2" style={{ gap: "20px" }}>
            <div style={{ background: "#12313D", border: "1px solid rgba(19, 216, 245, 0.2)", borderRadius: "16px", padding: "20px" }}>
              <h4 style={{ color: "#ffffff", fontSize: "15px", margin: "0 0 10px 0" }}>AI Engine Grounding Level</h4>
              <p style={{ color: "#9FB8C4", fontSize: "12px", margin: "0 0 14px 0" }}>Select clinical guideline strictness for RAG vector retrieval.</p>
              <select className="form-control-dark" defaultValue="strict">
                <option value="strict">Strict WHO & ICMR Grounding (Recommended)</option>
                <option value="moderate">Moderate Evidence Calibration</option>
                <option value="broad">Broad Geriatric Triage</option>
              </select>
            </div>

            <div style={{ background: "#12313D", border: "1px solid rgba(19, 216, 245, 0.2)", borderRadius: "16px", padding: "20px" }}>
              <h4 style={{ color: "#ffffff", fontSize: "15px", margin: "0 0 10px 0" }}>Clinical Safety Directive</h4>
              <p style={{ color: "#9FB8C4", fontSize: "12px", margin: "0 0 14px 0" }}>Active safety protocols enforced during symptom assessment.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "12px", color: "#27E3C5" }}>
                <span><Check size={14} /> Red-Flag Emergency Detection Active</span>
                <span><Check size={14} /> Drug Interaction Cross-Reference Active</span>
                <span><Check size={14} /> Elderly Patient Guidance Language Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const patientName = patient?.name || "Guest Patient";
  const patientAge = patient?.age ?? "Not set";
  const patientGender = patient?.gender || "Not set";
  const patientBlood = patient?.blood_group || "Not set";
  const patientId = patient?.id ? `VS-${patient.id}` : "Guest Mode";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {error && (
        <div role="alert" className="clinical-disclaimer-bar">
          <AlertCircle size={18} style={{ color: "#f59e0b", flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {/* PATIENT HEADER PROFILE CARD */}
      <div className="patient-summary-card">
        <div className="summary-left-group">
          <div className="patient-avatar-circle">
            {patientName.charAt(0).toUpperCase()}
          </div>
          <div className="summary-user-details">
            <div className="name-row">
              <h3>{patientName}</h3>
              <span className="visit-id-badge">Patient ID: #{patientId}</span>
            </div>
            <p className="demographics-text">
              {patientAge} Yrs • {patientGender} • Blood Group: <strong style={{ color: "#27E3C5" }}>{patientBlood}</strong>
            </p>
            <div style={{ fontSize: "12px", color: "#9FB8C4", marginTop: "4px" }}>
              <strong>History:</strong> {patient?.medical_history || "None"} • <strong>Meds:</strong> {patient?.current_medications || "None"}
            </div>
          </div>
        </div>

        <div className="summary-right-group">
          <div className="summary-stat-pill">
            <span className="stat-label">Total Reports</span>
            <span className="stat-value" style={{ fontSize: "24px", color: "#13D8F5", fontWeight: "800" }}>{reports.length}</span>
          </div>
        </div>
      </div>

      {/* HISTORICAL TIMELINE & REPORT DASHBOARD */}
      {reports.length === 0 ? (
        <div className="dark-glass-section" style={{ textAlign: "center", padding: "48px" }}>
          <HistoryIcon size={38} style={{ color: "#13D8F5", marginBottom: "12px" }} />
          <h3 style={{ color: "#ffffff", fontSize: "18px" }}>No Previous Reports Recorded</h3>
          <p style={{ color: "#9FB8C4", fontSize: "13px" }}>Run your first symptom analysis to start building permanent health memory.</p>
          {onStartNewAnalysis && (
            <button className="btn-hero-glow-primary" style={{ margin: "16px auto 0 auto" }} onClick={onStartNewAnalysis}>
              <Sparkles size={16} />
              <span>Start Health Analysis →</span>
            </button>
          )}
        </div>
      ) : (
        <div className="dashboard-history-layout">
          {/* HISTORY SIDEBAR */}
          <div className="dark-glass-section" style={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "12px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)", marginBottom: "14px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: "800", margin: 0, color: "#ffffff", display: "flex", alignItems: "center", gap: "8px" }}>
                <HistoryIcon size={16} style={{ color: "#13D8F5" }} /> Historical Reports
              </h3>
              <span className="visit-id-badge">{reports.length} Reports</span>
            </div>

            <div className="history-list" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {reports.map((r, idx) => {
                const isSelected = selectedReport && selectedReport.id === r.id;
                const rDate = new Date(r.created_at).toLocaleDateString("en-US", {
                  month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                });
                const rLvl = r.risk_assessment?.level || r.risk_assessment?.risk_level || "Moderate";
                const normalizedLevel = String(rLvl).toLowerCase();
                const badgeClass =
                  normalizedLevel === "high" || normalizedLevel === "critical"
                    ? "risk-pill-high"
                    : normalizedLevel === "moderate"
                      ? "risk-pill-moderate"
                      : "risk-pill-low";

                return (
                  <div
                    key={r.id || idx}
                    className={`activity-row ${isSelected ? "selected" : ""}`}
                    style={{
                      cursor: "pointer",
                      border: isSelected ? "1px solid #13D8F5" : "1px solid rgba(255, 255, 255, 0.08)",
                      background: isSelected ? "rgba(19, 216, 245, 0.12)" : "#12313D",
                      padding: "12px",
                      borderRadius: "12px",
                      transition: "all 0.2s ease"
                    }}
                    onClick={() => setSelectedReport(r)}
                  >
                    <div style={{ width: "100%" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                        <strong style={{ fontSize: "13px", color: "#ffffff" }}>Report #{reports.length - idx}</strong>
                        <span className={badgeClass} style={{ fontSize: "10px", padding: "2px 8px" }}>{rLvl}</span>
                      </div>

                      <p style={{ margin: "4px 0", fontSize: "12px", color: "#9FB8C4", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        🩺 {r.symptoms}
                      </p>

                      <span style={{ fontSize: "11px", color: "#64748b" }}>{rDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SELECTED REPORT DETAILS */}
          <div>
            {selectedReport && <ResultCard result={selectedReport} />}
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientDashboard;
