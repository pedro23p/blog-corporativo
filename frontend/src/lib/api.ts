import axios from "axios";
import { Toast } from "primereact/toast";

export const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

let toastRef: Toast | null = null;
export const registerApiToast = (toast: Toast | null) => {
  toastRef = toast;
};

const TOKEN_KEY = "token";

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let redirecting = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const msg =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      "Erro inesperado.";

    if (status === 403) {
      toastRef?.show({
        severity: "warn",
        summary: "Acesso negado",
        detail: msg || "Você não tem permissão para realizar esta ação.",
        life: 4000,
      });
    }

    if (status === 401 && !redirecting) {
      redirecting = true;
      localStorage.removeItem(TOKEN_KEY);
      toastRef?.show({
        severity: "warn",
        summary: "Sessão expirada",
        detail: "Faça login novamente.",
        life: 2500,
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 800);
    }

    return Promise.reject(error);
  }
);
