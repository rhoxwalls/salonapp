import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// 📌 Interceptor que mete el token actualizado en cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // siempre lee el último
  console.log(">>> Token en interceptor:", token); 
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

