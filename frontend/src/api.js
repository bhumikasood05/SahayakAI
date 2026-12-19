export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const BASE_URL = API_BASE_URL;

// Helper for Auth headers
export const getHeaders = (token) => {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// Helper to handle network connection issues and 401 token expiry
async function safeFetch(url, options = {}) {
  try {
    const response = await fetch(url, options);
    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    return response;
  } catch {
    throw new Error(`Backend server unavailable (${BASE_URL}). Please check if backend is running.`);
  }
}

// ==========================================
// AUTHENTICATION APIs
// ==========================================

export async function loginUser(email, password) {
  const response = await safeFetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "Login failed");
  }
  return await response.json();
}

export async function registerUser(name, email, password) {
  const response = await safeFetch(`${BASE_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "Registration failed");
  }
  return await response.json();
}

// ==========================================
// PATIENT APIs
// ==========================================

export async function getMyPatient(token) {
  const response = await safeFetch(`${BASE_URL}/patients/me`, {
    headers: getHeaders(token),
  });

  if (!response.ok) {
    if (response.status === 404) return null;
    if (response.status === 401) throw new Error("Session expired. Please log in again.");
    throw new Error("Failed to fetch patient profile");
  }

  return await response.json();
}

export async function createOrUpdatePatient(patientData, token) {
  const response = await safeFetch(`${BASE_URL}/patients`, {
    method: "POST",
    headers: getHeaders(token),
    body: JSON.stringify(patientData),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Authentication required: Please sign in or create an account to save patient profile.");
    }
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to save patient profile");
  }

  return await response.json();
}

// ==========================================
// SURVEY & ANALYSIS APIs
// ==========================================

export async function createSurvey(surveyData, token) {
  const response = await safeFetch(`${BASE_URL}/surveys`, {
    method: "POST",
    headers: getHeaders(token),
    body: JSON.stringify(surveyData),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Authentication required: Please sign in or create an account to perform AI clinical analysis.");
    }
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to create survey");
  }

  return await response.json();
}

export async function analyzePatient(surveyId, token) {
  const response = await safeFetch(`${BASE_URL}/analyze/${surveyId}`, {
    method: "POST",
    headers: getHeaders(token),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Authentication required: Please sign in or create an account to perform AI clinical analysis.");
    }
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "AI Analysis failed");
  }

  return await response.json();
}

// ==========================================
// PATIENT HISTORY / REPORTS APIs
// ==========================================

export async function getPatientReports(patientId, token) {
  const response = await safeFetch(`${BASE_URL}/reports/patient/${patientId}`, {
    headers: getHeaders(token),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch patient reports");
  }

  return await response.json();
}