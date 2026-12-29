import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

const getAuthToken = () =>
  localStorage.getItem("token") || sessionStorage.getItem("token");

const clearAuthStorage = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
};

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    const hasCustomAuthorization = Boolean(config.headers?.Authorization);

    // Do not replace gallery-specific bearer tokens.
    if (token && !hasCustomAuthorization) {
      config.headers.Authorization = `Bearer ${token}`;
      config._usesNormalAuth = true;
    } else {
      config._usesNormalAuth = false;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?._usesNormalAuth) {
      clearAuthStorage();
      window.dispatchEvent(new Event("trizen:auth-expired"));
    }

    return Promise.reject(error);
  }
);

export default api;
