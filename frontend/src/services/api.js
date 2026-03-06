import axios from "axios";

// Create Axios instance
export const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: false
});

// 🔐 REQUEST INTERCEPTOR
// Attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 🚨 RESPONSE INTERCEPTOR
// Auto logout if token invalid / expired
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 ||
        error.response?.status === 403) {

      console.log("Session expired");

      localStorage.removeItem("token");

      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);
