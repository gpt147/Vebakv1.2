import axios from 'axios';
import { API_ENDPOINTS } from '../utils/constants';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// Create axios instance with default configuration
export const apiClient = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 120000, // 2 minutes for AI processing
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging and auth
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging and error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.detail || error.message;
    
    console.error(`❌ API Error: ${status} ${error.config?.url} - ${message}`);
    
    // Handle specific error cases
    if (status === 401) {
      console.warn('🔐 Authentication required');
    } else if (status === 429) {
      console.warn('⚠️ Rate limit exceeded');
    } else if (status >= 500) {
      console.error('🔥 Server error occurred');
    }
    
    return Promise.reject(error);
  }
);

// API Methods
export const api = {
  // Health check
  health: async () => {
    try {
      const response = await apiClient.get('/health');
      return response.data;
    } catch (error) {
      throw new Error(`Health check failed: ${error.message}`);
    }
  },

  // AI Development
  developProject: async (prompt, preferences = {}) => {
    try {
      const response = await apiClient.post('/develop', {
        prompt,
        user_preferences: preferences
      });
      return response.data;
    } catch (error) {
      throw new Error(`Development failed: ${error.response?.data?.detail || error.message}`);
    }
  },

  // Model management
  getModels: async () => {
    try {
      const response = await apiClient.get('/models');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch models: ${error.message}`);
    }
  },

  // Cache management
  getCachedResult: async (resultId) => {
    try {
      const response = await apiClient.get(`/cache/${resultId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get cached result: ${error.message}`);
    }
  },

  clearCache: async () => {
    try {
      const response = await apiClient.delete('/cache');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to clear cache: ${error.message}`);
    }
  },

  // Emergent.sh specific endpoints (if implemented)
  emergentGenerate: async (prompt, options = {}) => {
    try {
      const response = await apiClient.post('/emergent/generate', {
        prompt,
        ...options
      });
      return response.data;
    } catch (error) {
      throw new Error(`Emergent generation failed: ${error.message}`);
    }
  }
};

export default apiClient;