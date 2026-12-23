const API_URL = "https://digital-me-production-204a057b.up.railway.app";
const TOKEN_KEY = "digital_me_access_token";

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);

  // Detect file uploads (FormData)
  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const headers = {
    ...(!isFormData && options.body
      ? { "Content-Type": "application/json" }
      : {}),
    ...options.headers,
  };

  // Attach authentication token
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle expired or invalid sessions
  if (response.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event("auth-expired"));
  }

  return response;
}

export { API_URL, TOKEN_KEY };