import axios from 'axios';

export const TOKEN_KEY = 'cgc_token';
export const USER_KEY = 'cgc_user';

const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err)
);

export default http;
