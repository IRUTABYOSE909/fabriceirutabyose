import axios from "axios";

const defaultBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const fallbackBaseUrls = [
  defaultBaseUrl,
  "http://localhost:5001/api",
  "http://localhost:5002/api",
  "http://localhost:5003/api"
].filter((value, index, list) => list.indexOf(value) === index);

const storedBaseUrl = localStorage.getItem("stockhub_api_base_url");

const api = axios.create({
  baseURL: storedBaseUrl || defaultBaseUrl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("stockhub_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response && originalRequest && !originalRequest._retriedPorts) {
      originalRequest._retriedPorts = true;

      for (const baseURL of fallbackBaseUrls) {
        if (baseURL === api.defaults.baseURL) {
          continue;
        }

        try {
          const retryResponse = await axios({
            ...originalRequest,
            baseURL,
            headers: originalRequest.headers
          });
          api.defaults.baseURL = baseURL;
          localStorage.setItem("stockhub_api_base_url", baseURL);
          return retryResponse;
        } catch (retryError) {
          continue;
        }
      }
    }

    if (error.response?.status === 401 && !originalRequest?.url?.includes("/auth/login")) {
      window.dispatchEvent(new Event("stockhub:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  return error.response?.data?.message || error.message || "Request failed. Please try again.";
}

export default api;
