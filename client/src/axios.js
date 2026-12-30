// axios.js
import axios from "axios";

const instance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5500/api",
  withCredentials: true, // Sends the cookie that holds the JWT
});

// Tells AuthContext to log out when the server no longer accepts the session.
instance.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) {
    window.dispatchEvent(new Event("unauthorized"));
  }
  return Promise.reject(error);
});

export default instance;
