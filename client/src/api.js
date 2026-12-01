
import axios from "axios";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://automotive-api-ukza.onrender.com/api"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_URL,
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
