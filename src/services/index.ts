// import axios from "axios";

// declare module "axios" {
//   export interface AxiosRequestConfig {
//     requiresAuth?: boolean;
//   }
// }

// const httpClient = axios.create({
 
// baseURL:"http://10.203.244.33:8069",

   
//   headers: {
//     deviceType: "Web",
//   },
//   timeout: 30000,
// });

// httpClient.interceptors.request.use(
//   (config) => {
//     // ✅ Only proceed if requiresAuth is true
//     if (config.requiresAuth) {
//       const token = localStorage.getItem("token");

//       // ✅ Add Authorization header only if token exists
//       if (token) {
//         config.headers["Authorization"] = `Bearer ${token}`;
//       } else {
//         console.warn("⚠️ No token found in localStorage. Request may be unauthorized.");
//       }
//     }

//     // ✅ Handle FormData (if uploading files)
//     if (config.data instanceof FormData) {
//       config.headers["Content-Type"] = "multipart/form-data";
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// export default httpClient;


import axios from "axios";

declare module "axios" {
  export interface AxiosRequestConfig {
    requiresAuth?: boolean;
  }
}

// ✅ Use VPS backend as base URL
const API_BASE = "http://103.168.19.113:8080/OTRAS-Demo";

const httpClient = axios.create({
  baseURL: API_BASE,
  headers: {
    deviceType: "Web",
  },
  timeout: 30000,
});

httpClient.interceptors.request.use(
  (config) => {
    // ✅ Add Authorization header if requiresAuth is true
    if (config.requiresAuth) {
      const token = localStorage.getItem("token");

      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      } else {
        console.warn("⚠️ No token found in localStorage. Request may be unauthorized.");
      }
    }

    // ✅ Handle FormData (for file uploads)
    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default httpClient;
