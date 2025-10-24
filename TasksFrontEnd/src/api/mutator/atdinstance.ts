import Axios, { AxiosRequestConfig } from "axios";

// Create an Axios instance with a base URL
export const AXIOS_INSTANCE = Axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
});

// Simple Orval mutator that just prepends the base URL
export const customInstance = <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig
): Promise<T> => {
  return AXIOS_INSTANCE({
    ...config,
    ...options,
  }).then(({ data }) => data);
};
