import React from "react";
import {
  Stethoscope,
  PlusCircle,
  History as HistoryIcon,
  LogOut,
  LogIn,
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  FileText,
  Settings,
  Search,
  Bell
} from "lucide-react";

export function TopHeader({ activeTab, setActiveTab, mobileOpen, setMobileOpen, token, user, onLogout, onOpenAuth }) {
  return (
    <header className="top-nav">
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className="nav-title-area">
          <span style={{ fontSize: "16px", fontWeight: "800", color: "#ffffff", letterSpacing: "0.2px" }}>
            {activeTab === "dashboard" ? "Clinical Assessment Command Center" : activeTab === "analyzer" ? "Symptom Assessment Wizard" : activeTab === "reports" ? "Clinical Diagnostic Reports" : activeTab === "settings" ? "System Settings & Preferences" : "Longitudinal Health Records"}
          </span>
        </div>
      </div>

      <div className="nav-header-right-group">
        {/* SEARCH BAR */}
        <div className="header-search-box">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            placeholder="Search symptoms, medical terms, reports..."
            className="search-input"
          />
        </div>

        {/* NOTIFICATIONS BUTTON */}
        <button className="btn-notification-icon" title="Notifications">
          <Bell size={16} />
          <span className="notification-dot"></span>
        </button>

        {/* NEW ANALYSIS ACTION BUTTON */}
        <button
          className="btn-nav-action primary"
          onClick={() => setActiveTab("analyzer")}
        >
          <PlusCircle size={15} />
          <span>+ New Analysis</span>
        </button>

        {token ? (
          <button className="btn-nav-action" style={{ background: "rgba(240, 77, 94, 0.15)", color: "#F04D5E", border: "1px solid rgba(240, 77, 94, 0.3)" }} onClick={onLogout} title="Sign Out">
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        ) : (
          <button className="btn-nav-action primary" onClick={onOpenAuth}>
            <LogIn size={14} />
            <span>Login</span>
          </button>
        )}
      </div>
    </header>
  );
}

function Navbar({ activeTab, setActiveTab, token, user, onLogout, onOpenAuth, mobileOpen, setMobileOpen, onStartAnalysis }) {
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : user?.email ? user.email.charAt(0).toUpperCase() : "U";

  const handleScrollTo = (id) => (e) => {
    e.preventDefault();
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth" });
    }
  };

  // LANDING PAGE HEADER
  if (activeTab === "landing") {
    return (
      <header className="landing-header" style={{
        height: "72px",
        background: "#071A20",
        borderBottom: "1px solid rgba(18, 199, 229, 0.15)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 40px",
        position: "sticky",
        top: 0,
        zIndex: 1000
      }}>
        <div className="sidebar-brand" style={{ border: "none", padding: 0 }} onClick={() => setActiveTab("landing")}>
          <div className="brand-icon">
            <Stethoscope size={22} />
          </div>
          <div className="brand-text">
            <h2>Sahayak<span>AI</span></h2>
            <p>Multi-Agent Healthcare AI</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <a href="#how-it-works" onClick={handleScrollTo("how-it-works")} style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "14px", fontWeight: "600" }}>Workflow</a>
          <a href="#features" onClick={handleScrollTo("features")} style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "14px", fontWeight: "600" }}>Features</a>

          {token ? (
            <button className="btn-hero-primary" style={{ padding: "8px 18px", fontSize: "13px" }} onClick={() => setActiveTab("dashboard")}>
              <span>Go to Command Center</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn-nav-action" style={{ background: "rgba(255,255,255,0.08)", color: "#ffffff", border: "1px solid rgba(255,255,255,0.2)" }} onClick={onOpenAuth}>
                <LogIn size={14} />
                <span>Sign In</span>
              </button>
              <button className="btn-hero-primary" style={{ padding: "8px 18px", fontSize: "13px" }} onClick={onStartAnalysis}>
                <span>Start Analysis</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </header>
    );
  }

  // FIXED LEFT SIDEBAR (260px)
  return (
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div>
        {/* BRAND LOGO */}
        <div className="sidebar-brand" onClick={() => { setActiveTab("dashboard"); setMobileOpen(false); }}>
          <div className="brand-icon">
            <Stethoscope size={22} />
          </div>
          <div className="brand-text">
            <h2>Sahayak<span>AI</span></h2>
            <p>Healthcare AI Engine</p>
          </div>
        </div>

        {/* SIDEBAR NAVIGATION LINKS */}
        <nav className="sidebar-nav">
          <button
            className={`nav-link ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => { setActiveTab("dashboard"); setMobileOpen(false); }}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>

          <button
            className={`nav-link ${activeTab === "analyzer" ? "active" : ""}`}
            onClick={() => { setActiveTab("analyzer"); setMobileOpen(false); }}
          >
            <PlusCircle size={16} />
            <span>New Analysis</span>
          </button>

          <button
            className={`nav-link ${activeTab === "history" ? "active" : ""}`}
            onClick={() => { setActiveTab("history"); setMobileOpen(false); }}
          >
            <HistoryIcon size={16} />
            <span>Health History</span>
          </button>

          <button
            className={`nav-link ${activeTab === "reports" ? "active" : ""}`}
            onClick={() => { setActiveTab("reports"); setMobileOpen(false); }}
          >
            <FileText size={16} />
            <span>Reports</span>
          </button>

          <button
            className={`nav-link ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => { setActiveTab("settings"); setMobileOpen(false); }}
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>
        </nav>
      </div>

      {/* SIDEBAR WIDGET & FOOTER USER PROFILE */}
      <div>
        {/* LIVE AI SYSTEM STATUS CARD */}
        <div className="sidebar-assistant-card">
          <div className="assistant-card-header">
            <div className="pulse-dot"></div>
            <span>AI SYSTEM STATUS</span>
          </div>
          <div className="assistant-card-body">
            <p style={{ color: "#24E3C5", fontWeight: "600", fontSize: "11px", margin: "2px 0" }}>● 7 AI Agents Online</p>
            <p style={{ color: "#12C7E5", fontWeight: "600", fontSize: "11px", margin: "2px 0" }}>● FAISS Vector Store Ready</p>
            <p style={{ color: "#20D67D", fontWeight: "600", fontSize: "11px", margin: "2px 0" }}>● Clinical Safety Active</p>
          </div>
        </div>

        {/* USER PROFILE & AUTH ACTION */}
        <div className="sidebar-user">
          {token ? (
            <>
              <div className="user-info-flex">
                <div className="user-avatar">{userInitial}</div>
                <div className="user-details">
                  <h4>{user?.name || "Patient Profile"}</h4>
                  <p>{user?.email || "Signed In User"}</p>
                </div>
              </div>
              <button className="btn-icon-danger" onClick={onLogout} title="Sign Out">
                <LogOut size={14} />
              </button>
            </>
          ) : (
            <button
              className="btn-nav-action primary"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={onOpenAuth}
            >
              <LogIn size={14} />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

export default Navbar;