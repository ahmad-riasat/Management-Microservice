import axios from "axios";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5003/api/management",
  headers: {
    "Content-Type": "application/json",
  },
});

// Piggybacked server health listener
let healthListener = null;
export const setHealthListener = (fn) => {
  healthListener = fn;
};

const notifyHealth = (status) => {
  if (healthListener) {
    healthListener({ status, lastChecked: new Date() });
  }
};

// Request interceptor: attach JWT
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("mgmt_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: piggyback health status on every reply/error
axiosClient.interceptors.response.use(
  (response) => {
    notifyHealth("Operational");
    return response;
  },
  (error) => {
    if (!error.response || error.response.status >= 500) {
      notifyHealth("Offline");
    } else {
      // 4xx means the server IS alive and responded
      notifyHealth("Operational");
    }
    return Promise.reject(error);
  }
);

export default axiosClient;