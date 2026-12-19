import React, { useState, useEffect } from "react";
import Navbar, { TopHeader } from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import DashboardHome from "./components/DashboardHome";
import SymptomAnalyzer from "./components/SymptomAnalyzer";
import PatientDashboard from "./components/PatientDashboard";
import AuthModal from "./components/AuthModal";
import { API_BASE_URL } from "./api";

import "./App.css";

// Fail-safe Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("SahayakAI UI Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "40px", textAlign: "center", background: "#071A20", color: "#ffffff", borderRadius: "16px" }}>
          <h2 style={{ color: "#F04D5E", marginBottom: "12px" }}>Something went wrong loading this section.</h2>
          <p style={{ color: "#9FB8C4", fontSize: "14px", marginBottom: "20px" }}>
            {this.state.error?.toString() || "An unexpected error occurred."}
          </p>
          <button
            className="btn-hero-glow-primary"
            onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
          >
            <span>Reload Application</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [activeTab, setActiveTab] = useState("landing");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [patient, setPatient] = useState(null);
  const [reports, setReports] = useState([]);

  const API_BASE = API_BASE_URL;

  // Fetch patient profile and history when token is available
  useEffect(() => {
    if (token) {
      fetchAppData();
    }
  }, [token]);

  const fetchAppData = async () => {
    try {
      const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
      const patientRes = await fetch(`${API_BASE}/patients/me`, { headers });
      if (patientRes.status === 401) {
        console.warn("Unauthorized token detected. Logging out...");
        handleLogout();
        return;
      }
      if (patientRes.ok) {
        const pData = await patientRes.json();
        setPatient(pData);
        const reportsRes = await fetch(`${API_BASE}/reports/patient/${pData.id}`, { headers });
        if (reportsRes.ok) {
          const rData = await reportsRes.json();
          setReports(rData);
        }
      }
    } catch (err) {
      console.warn("Could not load app data:", err);
    }
  };

  const handleLoginSuccess = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    setToken("");
    setUser(null);
    setPatient(null);
    setReports([]);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setActiveTab("landing");
  };

  const handleStartAnalysis = () => {
    setActiveTab("dashboard");
  };

  return (
    <ErrorBoundary>
      <div className="app-container" style={{ flexDirection: activeTab === "landing" ? "column" : "row" }}>
        {/* Sidebar Navigation */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          token={token}
          user={user}
          onLogout={handleLogout}
          onOpenAuth={() => setAuthModalOpen(true)}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          onStartAnalysis={handleStartAnalysis}
        />

        {/* Main Content Area */}
        {activeTab === "landing" ? (
          <LandingPage
            onStartAnalysis={handleStartAnalysis}
            onOpenAuth={() => setAuthModalOpen(true)}
            token={token}
          />
        ) : (
          <div className="main-wrapper">
            <TopHeader
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              mobileOpen={mobileOpen}
              setMobileOpen={setMobileOpen}
              token={token}
              user={user}
              onLogout={handleLogout}
              onOpenAuth={() => setAuthModalOpen(true)}
            />

            <main className="page-container">
              {activeTab === "dashboard" && (
                <DashboardHome
                  user={user}
                  patient={patient}
                  reports={reports}
                  onStartNewAnalysis={() => setActiveTab("analyzer")}
                  onViewHistory={() => setActiveTab("history")}
                  onSelectReport={() => setActiveTab("history")}
                />
              )}

              {activeTab === "analyzer" && (
                <SymptomAnalyzer
                  token={token}
                  onOpenAuth={() => setAuthModalOpen(true)}
                  onCompleteAnalysis={fetchAppData}
                />
              )}

              {(activeTab === "history" || activeTab === "reports" || activeTab === "settings" || !["dashboard", "analyzer", "landing"].includes(activeTab)) && (
                <PatientDashboard
                  token={token}
                  activeTab={activeTab}
                  onStartNewAnalysis={() => setActiveTab("analyzer")}
                />
              )}
            </main>
          </div>
        )}

        {/* Authentication Modal */}
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;