import React, { useState } from "react";
import { loginUser, registerUser } from "../api";
import { Stethoscope, Mail, Lock, User, Eye, EyeOff, AlertCircle, X, CheckCircle2 } from "lucide-react";

function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await registerUser(formData.name, formData.email, formData.password);
        const tokenRes = await loginUser(formData.email, formData.password);
        onLoginSuccess(tokenRes.access_token, { name: formData.name, email: formData.email });
      } else {
        const tokenRes = await loginUser(formData.email, formData.password);
        const nameFromEmail = formData.email.split("@")[0];
        onLoginSuccess(tokenRes.access_token, { name: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1), email: formData.email });
      }
      onClose();
    } catch (err) {
      setError(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-backdrop" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: "18px", right: "18px",
            background: "none", border: "none", color: "var(--slate-400)", cursor: "pointer"
          }}
        >
          <X size={20} />
        </button>

        <div className="auth-header">
          <div className="auth-brand-logo">
            <Stethoscope size={28} />
          </div>
          <h2>Sahayak<span>AI</span></h2>
          <p>Multi-Agent Multi-RAG Healthcare Assistant</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isRegister ? "active" : ""}`}
            onClick={() => { setIsRegister(false); setError(""); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${isRegister ? "active" : ""}`}
            onClick={() => { setIsRegister(true); setError(""); }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="alert-box alert-danger">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="auth-form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Dr. Rajesh Sharma or Patient Name"
                />
              </div>
            </div>
          )}

          <div className="auth-form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="patient@example.com"
              />
            </div>
          </div>

          <div className="auth-form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? "Authenticating..." : isRegister ? "Register & Connect" : "Sign In to SahayakAI"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "16px" }}>
          <button
            type="button"
            onClick={() => { setIsRegister(!isRegister); setError(""); }}
            style={{
              background: "none",
              border: "none",
              color: "#0284c7",
              fontWeight: "700",
              cursor: "pointer",
              fontSize: "13.5px",
              textDecoration: "underline"
            }}
          >
            {isRegister ? "Already have an account? Sign In" : "Don't have an account? Click here to Create Account"}
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: "14px", fontSize: "12px", color: "var(--slate-500)" }}>
          🔒 Secured with JWT Authentication & Encrypted Database Storage
        </p>
      </div>
    </div>
  );
}

export default AuthModal;
