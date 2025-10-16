import { useState, useCallback } from 'react';
import Constants from 'expo-constants';

// Get the backend URL from environment variables
const getApiBaseUrl = () => {
  // Try different ways to get the backend URL
  if (Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL) {
    return Constants.expoConfig.extra.EXPO_PUBLIC_BACKEND_URL;
  }
  if (process.env.EXPO_PUBLIC_BACKEND_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_URL;
  }
  // Fallback to the preview URL
  return 'https://parent-helper-22.preview.emergentagent.com';
};

const API_BASE_URL = getApiBaseUrl();

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  created_at: string;
  updated_at: string;
}

export interface EmotionalAttitude {
  id: string;
  name: string;
  description: string;
  category: string;
  age_groups: string[];
}

export interface Suggestion {
  id: string;
  attitude_id: string;
  age_group: string;
  title: string;
  description: string;
  techniques: string[];
  helpful_phrases: string[];
  activities: string[];
}

export interface SituationRecord {
  id: string;
  child_id: string;
  attitude_id: string;
  suggestion_used_id?: string;
  effectiveness_rating?: number;
  notes?: string;
  created_at: string;
}

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export const useApi = () => {
  const [state, setState] = useState<ApiState<any>>({
    data: null,
    loading: false,
    error: null,
  });

  const makeRequest = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const url = `${API_BASE_URL}/api${endpoint}`;
      console.log('Making API request to:', url);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setState({ data, loading: false, error: null });
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState({ data: null, loading: false, error: errorMessage });
      throw error;
    }
  }, []);

  // Child Profile API methods
  const createChild = useCallback(async (name: string, age: number): Promise<ChildProfile> => {
    return makeRequest('/children', {
      method: 'POST',
      body: JSON.stringify({ name, age }),
    });
  }, [makeRequest]);

  const getChildren = useCallback(async (): Promise<ChildProfile[]> => {
    return makeRequest('/children');
  }, [makeRequest]);

  const getChild = useCallback(async (id: string): Promise<ChildProfile> => {
    return makeRequest(`/children/${id}`);
  }, [makeRequest]);

  const updateChild = useCallback(async (id: string, name: string, age: number): Promise<ChildProfile> => {
    return makeRequest(`/children/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, age }),
    });
  }, [makeRequest]);

  const deleteChild = useCallback(async (id: string): Promise<void> => {
    return makeRequest(`/children/${id}`, {
      method: 'DELETE',
    });
  }, [makeRequest]);

  // Attitudes API methods
  const getAttitudes = useCallback(async (language: string = 'pt'): Promise<EmotionalAttitude[]> => {
    return makeRequest(`/attitudes?lang=${language}`);
  }, [makeRequest]);

  const getAttitude = useCallback(async (id: string): Promise<EmotionalAttitude> => {
    return makeRequest(`/attitudes/${id}`);
  }, [makeRequest]);

  // Suggestions API methods
  const getSuggestions = useCallback(async (attitudeId?: string, ageGroup?: string): Promise<Suggestion[]> => {
    const params = new URLSearchParams();
    if (attitudeId) params.append('attitude_id', attitudeId);
    if (ageGroup) params.append('age_group', ageGroup);
    
    const query = params.toString();
    return makeRequest(`/suggestions${query ? `?${query}` : ''}`);
  }, [makeRequest]);

  const getSuggestionsForChild = useCallback(async (childId: string, attitudeId: string, language: string = 'pt'): Promise<Suggestion> => {
    return makeRequest(`/suggestions/${childId}/${attitudeId}?lang=${language}`);
  }, [makeRequest]);

  // Situations API methods
  const createSituation = useCallback(async (
    childId: string,
    attitudeId: string,
    suggestionUsedId?: string,
    effectivenessRating?: number,
    notes?: string
  ): Promise<SituationRecord> => {
    return makeRequest('/situations', {
      method: 'POST',
      body: JSON.stringify({
        child_id: childId,
        attitude_id: attitudeId,
        suggestion_used_id: suggestionUsedId,
        effectiveness_rating: effectivenessRating,
        notes,
      }),
    });
  }, [makeRequest]);

  const getSituations = useCallback(async (childId?: string): Promise<SituationRecord[]> => {
    const params = childId ? `?child_id=${childId}` : '';
    return makeRequest(`/situations${params}`);
  }, [makeRequest]);

  // Delete situations functions
  const deleteSituation = useCallback(async (situationId: string): Promise<void> => {
    return makeRequest(`/situations/${situationId}`, {
      method: 'DELETE',
    });
  }, [makeRequest]);

  const deleteChildSituations = useCallback(async (childId: string): Promise<void> => {
    return makeRequest(`/situations/child/${childId}`, {
      method: 'DELETE',
    });
  }, [makeRequest]);

  const deleteAllSituations = useCallback(async (): Promise<void> => {
    return makeRequest('/situations', {
      method: 'DELETE',
    });
  }, [makeRequest]);

  // Analytics API methods
  const getChildAnalytics = useCallback(async (childId: string) => {
    return makeRequest(`/analytics/child/${childId}`);
  }, [makeRequest]);

  return {
    ...state,
    createChild,
    getChildren,
    getChild,
    updateChild,
    deleteChild,
    getAttitudes,
    getAttitude,
    getSuggestions,
    getSuggestionsForChild,
    createSituation,
    getSituations,
    deleteSituation,
    deleteChildSituations,
    deleteAllSituations,
    getChildAnalytics,
  };
};