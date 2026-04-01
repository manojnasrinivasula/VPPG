// API Configuration
// Uses environment variable or falls back to localhost for development

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH_REGISTER: `${API_BASE_URL}/api/auth/register`,
  AUTH_LOGIN: `${API_BASE_URL}/api/auth/login`,
  AUTH_ME: `${API_BASE_URL}/api/auth/me`,

  // Pulse endpoints
  PULSE_READING: `${API_BASE_URL}/api/pulse/reading`,
  PULSE_HISTORY: `${API_BASE_URL}/api/pulse/history`,
  PULSE_ANALYTICS: `${API_BASE_URL}/api/pulse/analytics`,
  PULSE_DETECT_FACE: `${API_BASE_URL}/api/pulse/detect-face`,
  PULSE_EXPORT_PDF: `${API_BASE_URL}/api/pulse/export-pdf`,
};

export default { API_BASE_URL, API_ENDPOINTS };
