import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:5000",
});

axiosInstance.interceptors.request.use(
  (config) => {
    let accessToken = "";
    
    try {
      // Get token from sessionStorage (matching your auth context)
      const rawToken = sessionStorage.getItem("accessToken");
      console.log("Raw token from sessionStorage:", rawToken);
      
      if (rawToken) {
        // Parse the JSON string to get the actual token
        accessToken = JSON.parse(rawToken);
        console.log("Parsed token:", accessToken ? accessToken.substring(0, 20) + "..." : "null");
      }
    } catch (error) {
      console.error("Error parsing token:", error);
      // Fallback: try as plain string
      accessToken = sessionStorage.getItem("accessToken") || "";
    }

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
      console.log("✅ Authorization header set:", config.headers.Authorization.substring(0, 30) + "...");
    } else {
      console.log("❌ No token found - request will be unauthorized");
    }

    console.log("Request URL:", config.url);
    return config;
  },
  (err) => Promise.reject(err)
);

export default axiosInstance;