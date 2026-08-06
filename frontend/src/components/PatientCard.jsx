import React from "react";
import { UserRound, Droplet, Calendar, FileText } from "lucide-react";

function PatientCard({ patient }) {
  if (!patient) return null;

  return (
    <div className="card-section">
      <div className="section-header-row">
        <h3>
          <UserRound style={{ color: "var(--primary-teal)" }} size={20} />
          <span>Patient Profile</span>
        </h3>
        <span className="badge-tag">ID #{patient.id}</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px", fontSize: "13px" }}>
        <div>
          <span style={{ fontSize: "11px", color: "var(--slate-500)", textTransform: "uppercase", fontWeight: "700" }}>Age</span>
          <p style={{ margin: "2px 0 0 0", fontWeight: "600" }}><Calendar size={14} style={{ marginRight: "4px" }} /> {patient.age} Years</p>
        </div>

        <div>
          <span style={{ fontSize: "11px", color: "var(--slate-500)", textTransform: "uppercase", fontWeight: "700" }}>Gender</span>
          <p style={{ margin: "2px 0 0 0", fontWeight: "600" }}>{patient.gender}</p>
        </div>

        <div>
          <span style={{ fontSize: "11px", color: "var(--slate-500)", textTransform: "uppercase", fontWeight: "700" }}>Blood Group</span>
          <p style={{ margin: "2px 0 0 0", fontWeight: "600" }}><Droplet size={14} style={{ marginRight: "4px" }} /> {patient.blood_group || "N/A"}</p>
        </div>

        <div>
          <span style={{ fontSize: "11px", color: "var(--slate-500)", textTransform: "uppercase", fontWeight: "700" }}>Medical History</span>
          <p style={{ margin: "2px 0 0 0", fontWeight: "600" }}>{patient.medical_history || "None"}</p>
        </div>
      </div>
    </div>
  );
}

export default PatientCard;