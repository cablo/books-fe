import axios, { type AxiosRequestConfig } from 'axios';

const apiBaseUrl = '/api';

export const http = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
  return http.request<T>(config).then(({ data }) => data);
};
