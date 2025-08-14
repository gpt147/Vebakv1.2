import { useState, useCallback } from 'react';
import { apiClient } from '../services/api';
import { AI_MODELS } from '../utils/constants';

export const useAI = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const phases = [
    { name: 'architecture', label: '🏗️ Architecture Planning', progress: 25 },
    { name: 'review', label: '👥 Peer Review', progress: 50 },
    { name: 'generation', label: '⚡ Code Generation', progress: 75 },
    { name: 'analysis', label: '🧠 Structure Analysis', progress: 100 }
  ];

  const developProject = useCallback(async (prompt, preferences = {}) => {
    setIsProcessing(true);
    setError(null);
    setProgress(0);
    setResult(null);

    try {
      // Simulate phase progression for UI feedback
      for (let i = 0; i < phases.length; i++) {
        setCurrentPhase(phases[i].label);
        setProgress(phases[i].progress - 15); // Show progress building up
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      const response = await apiClient.post('/develop', {
        prompt,
        user_preferences: {
          ...preferences,
          ai_models: AI_MODELS,
          use_emergent: true
        }
      });

      setResult(response.data);
      setProgress(100);
      setCurrentPhase('✅ Development Complete');
      
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
      setCurrentPhase('❌ Development Failed');
    } finally {
      setIsProcessing(false);
      
      // Reset after a delay
      setTimeout(() => {
        setCurrentPhase('');
        setProgress(0);
      }, 3000);
    }
  }, []);

  const getAvailableModels = useCallback(async () => {
    try {
      const response = await apiClient.get('/models');
      return response.data;
    } catch (err) {
      console.error('Failed to fetch models:', err);
      return AI_MODELS;
    }
  }, []);

  const clearCache = useCallback(async () => {
    try {
      await apiClient.delete('/cache');
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  return {
    // State
    isProcessing,
    currentPhase,
    progress,
    result,
    error,
    phases,
    
    // Actions
    developProject,
    getAvailableModels,
    clearCache
  };
};