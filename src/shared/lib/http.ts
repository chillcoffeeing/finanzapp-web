import axios, { type AxiosInstance } from 'axios';
import { tokenStorage } from './token-storage';

export const createHttp = (baseURL: string): AxiosInstance => {
  const instance = axios.create({ baseURL, timeout: 15_000 });

  instance.interceptors.request.use((config) => {
    const token = tokenStorage.get();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  instance.interceptors.response.use(
    (r) => r,
    (error) => {
      if (error?.response?.status === 401) {
        tokenStorage.clear();
        if (!location.pathname.startsWith('/login')) {
          location.replace('/login');
        }
      }
      return Promise.reject(error);
    },
  );

  return instance;
};

export const http = createHttp(import.meta.env.VITE_API_URL);
