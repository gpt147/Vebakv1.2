// Vebak V-Next Constants
export const APP_CONFIG = {
  name: "Vebak V-Next",
  version: "2.0.0",
  description: "Advanced AI Development Nexus",
  emergentIntegration: true,
};

export const THEMES = {
  CYBERPUNK: "cyberpunk",
  NEON: "neon", 
  MATRIX: "matrix",
  HOLOGRAM: "hologram"
};

export const AI_MODELS = {
  ARCHITECT: {
    primary: "gpt-4o-mini",
    backup: "claude-3-haiku-20240307",
    role: "System Architecture & Planning"
  },
  PEER_REVIEW: {
    models: ["gpt-4o-mini", "claude-3-haiku-20240307", "gemini-1.5-flash"],
    role: "Code Review & Optimization"
  },
  LEAD_PROGRAMMER: {
    primary: "gpt-4o-mini", 
    backup: "claude-3-sonnet-20240229",
    role: "Code Generation & Implementation"
  }
};

export const LANGUAGES = {
  javascript: { icon: "⚡", color: "#f7df1e" },
  typescript: { icon: "🔷", color: "#3178c6" },
  python: { icon: "🐍", color: "#3776ab" },
  html: { icon: "🌐", color: "#e34c26" },
  css: { icon: "🎨", color: "#1572b6" },
  json: { icon: "📋", color: "#000000" },
  markdown: { icon: "📝", color: "#083fa1" },
  react: { icon: "⚛️", color: "#61dafb" },
  vue: { icon: "💚", color: "#4fc08d" },
  default: { icon: "📄", color: "#666666" }
};

export const ANIMATION_DURATIONS = {
  FAST: "0.2s",
  MEDIUM: "0.4s", 
  SLOW: "0.8s",
  ULTRA_SLOW: "1.2s"
};

export const EFFECTS = {
  GLOW: "0 0 20px currentColor",
  NEON_GLOW: "0 0 5px currentColor, 0 0 10px currentColor, 0 0 20px currentColor",
  HOLOGRAM_GLOW: "0 0 10px rgba(0, 255, 255, 0.5), inset 0 0 10px rgba(0, 255, 255, 0.1)",
  GLASS_BLUR: "blur(16px)",
  NEURAL_PULSE: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite"
};

export const GRADIENTS = {
  CYBERPUNK: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  NEON: "linear-gradient(135deg, #00f5ff 0%, #ff0080 100%)", 
  MATRIX: "linear-gradient(135deg, #00ff00 0%, #003300 100%)",
  HOLOGRAM: "linear-gradient(135deg, #00ffff 0%, #0080ff 50%, #8000ff 100%)",
  NEURAL: "linear-gradient(45deg, #ff006e, #8338ec, #3a86ff)"
};

export const API_ENDPOINTS = {
  DEVELOP: "/api/develop",
  MODELS: "/api/models", 
  CACHE: "/api/cache",
  HEALTH: "/api/health",
  EMERGENT_GENERATE: "/api/emergent/generate"
};