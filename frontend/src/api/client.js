import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// Automatically attach JWT token from localStorage to every API request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("geodrop_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
